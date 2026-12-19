function useUploadQueue(files) {
  const [items, setItems] = useState(() =>
    files.map((file) => ({
      ...file,
      status: 'idle',
      attempts: 0,
      error: null,
    }))
  );

  // Source of truth for upload state
  const itemsRef = useRef(items);

  // Files waiting to be uploaded
  const queueRef = useRef([]);

  // Currently running uploads: id -> AbortController
  const activeRef = useRef(new Map());

  // Pending retry timers: id -> timeout
  const retryTimersRef = useRef(new Map());

  // Update React state and ref together
  const updateItems = (updater) => {
    const next =
      typeof updater === 'function' ? updater(itemsRef.current) : updater;

    itemsRef.current = next;
    setItems(next);
  };

  const updateItem = (id, changes) => {
    updateItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...changes } : item))
    );
  };

  // Worker pool / scheduler
  const pump = () => {
    while (activeRef.current.size < MAX_CONCURRENT) {
      // Find the next queued item that isn't already active
      const index = queueRef.current.findIndex(
        (id) => !activeRef.current.has(id)
      );

      if (index === -1) break;

      const id = queueRef.current.splice(index, 1)[0];

      const item = itemsRef.current.find((i) => i.id === id);

      if (!item || item.status !== 'queued') {
        continue;
      }

      // Start one upload
      const controller = new AbortController();

      activeRef.current.set(id, controller);

      const attempt = item.attempts + 1;

      updateItem(id, {
        status: 'uploading',
        attempts: attempt,
        error: null,
      });

      uploadFile(item, { signal: controller.signal })
        .then(() => {
          // Don't overwrite a cancelled or otherwise changed item
          const current = itemsRef.current.find((i) => i.id === id);

          if (current?.status !== 'uploading') return;

          updateItem(id, {
            status: 'done',
            error: null,
          });
        })
        .catch((err) => {
          const current = itemsRef.current.find((i) => i.id === id);

          // Cancellation must never trigger an automatic retry
          if (err.name === 'AbortError' || current?.status !== 'uploading') {
            return;
          }

          if (attempt < MAX_ATTEMPTS) {
            // Exponential backoff: 1s, then 2s
            const delay = 1000 * Math.pow(2, attempt - 1);

            updateItem(id, {
              status: 'queued',
              error: err.message,
            });

            const timer = setTimeout(() => {
              retryTimersRef.current.delete(id);

              const latest = itemsRef.current.find((i) => i.id === id);

              if (latest?.status !== 'queued') return;

              if (!queueRef.current.includes(id)) {
                queueRef.current.push(id);
              }

              pump();
            }, delay);

            retryTimersRef.current.set(id, timer);
          } else {
            updateItem(id, {
              status: 'failed',
              error: err.message,
            });
          }
        })
        .finally(() => {
          // Release this worker slot
          if (activeRef.current.get(id) === controller) {
            activeRef.current.delete(id);
          }

          // Immediately start the next available file
          pump();
        });
    }
  };

  // Start all idle files
  const start = () => {
    const idleItems = itemsRef.current.filter((item) => item.status === 'idle');

    if (idleItems.length === 0) return;

    updateItems((prev) =>
      prev.map((item) =>
        item.status === 'idle' ? { ...item, status: 'queued' } : item
      )
    );

    queueRef.current.push(...idleItems.map((item) => item.id));

    pump();
  };

  // Cancel queued or uploading files
  const cancel = (id) => {
    const item = itemsRef.current.find((i) => i.id === id);

    if (!item || (item.status !== 'queued' && item.status !== 'uploading')) {
      return;
    }

    // Remove from waiting queue
    queueRef.current = queueRef.current.filter((queuedId) => queuedId !== id);

    // Cancel pending retry
    const timer = retryTimersRef.current.get(id);

    if (timer) {
      clearTimeout(timer);
      retryTimersRef.current.delete(id);
    }

    // Mark cancelled before aborting to prevent retries
    updateItem(id, {
      status: 'cancelled',
      error: null,
    });

    // Abort an active upload
    const controller = activeRef.current.get(id);

    if (controller) {
      controller.abort();
    }
  };

  // Manually retry a failed or cancelled file
  const retry = (id) => {
    const item = itemsRef.current.find((i) => i.id === id);

    if (!item || (item.status !== 'failed' && item.status !== 'cancelled')) {
      return;
    }

    const timer = retryTimersRef.current.get(id);

    if (timer) {
      clearTimeout(timer);
      retryTimersRef.current.delete(id);
    }

    updateItem(id, {
      status: 'queued',
      attempts: 0,
      error: null,
    });

    if (!queueRef.current.includes(id)) {
      queueRef.current.push(id);
    }

    pump();
  };

  return {
    items,
    start,
    cancel,
    retry,
  };
}
