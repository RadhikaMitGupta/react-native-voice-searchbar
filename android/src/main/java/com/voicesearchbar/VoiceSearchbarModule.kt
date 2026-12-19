
package com.voicesearchbar

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UiThreadUtil

class VoiceSearchbarModule(
  reactContext: ReactApplicationContext
) : NativeVoiceSearchbarSpec(reactContext), RecognitionListener {

  private var recognizer: SpeechRecognizer? = null
  private var listening = false
  private var interimResultsEnabled = true

  override fun getName(): String = NAME

  override fun startListening(
    language: String,
    interimResults: Boolean,
    promise: Promise
  ) {
    if (
      ContextCompat.checkSelfPermission(
        reactApplicationContext,
        Manifest.permission.RECORD_AUDIO
      ) != PackageManager.PERMISSION_GRANTED
    ) {
      promise.reject("E_PERMISSION", "Microphone permission not granted")
      return
    }

    if (!SpeechRecognizer.isRecognitionAvailable(reactApplicationContext)) {
      promise.reject("E_UNAVAILABLE", "Speech recognition is unavailable")
      return
    }

    UiThreadUtil.runOnUiThread {
      try {
        if (listening) {
          promise.reject("E_BUSY", "Speech recognition is already running")
          return@runOnUiThread
        }

        interimResultsEnabled = interimResults

        recognizer?.destroy()

        recognizer = SpeechRecognizer
          .createSpeechRecognizer(reactApplicationContext)
          .also {
            it.setRecognitionListener(this)
          }

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
          putExtra(
            RecognizerIntent.EXTRA_LANGUAGE_MODEL,
            RecognizerIntent.LANGUAGE_MODEL_FREE_FORM
          )
          putExtra(RecognizerIntent.EXTRA_LANGUAGE, language)
          putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, language)
          putExtra(
            RecognizerIntent.EXTRA_PARTIAL_RESULTS,
            interimResults
          )
          putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
        }

        recognizer?.startListening(intent)
        promise.resolve(null)
      } catch (error: Exception) {
        listening = false
        destroyRecognizer()
        promise.reject("E_START", error.message, error)
      }
    }
  }

  override fun stopListening() {
    UiThreadUtil.runOnUiThread {
      recognizer?.stopListening()
    }
  }

  override fun cancelListening() {
    UiThreadUtil.runOnUiThread {
      listening = false
      recognizer?.cancel()
      destroyRecognizer()
      emitEvent(
        "onSpeechEnd",
        "",
        true,
        "",
        "Speech recognition cancelled"
      )
    }
  }

  override fun isAvailable(promise: Promise) {
    promise.resolve(
      SpeechRecognizer.isRecognitionAvailable(reactApplicationContext)
    )
  }

  override fun requestPermissions(promise: Promise) {
    promise.resolve(
      ContextCompat.checkSelfPermission(
        reactApplicationContext,
        Manifest.permission.RECORD_AUDIO
      ) == PackageManager.PERMISSION_GRANTED
    )
  }

  override fun onReadyForSpeech(params: Bundle?) {
    listening = true
    emitEvent("onSpeechStart")
  }

  override fun onBeginningOfSpeech() {}

  override fun onRmsChanged(rmsdB: Float) {}

  override fun onBufferReceived(buffer: ByteArray?) {}

  override fun onEndOfSpeech() {}

  override fun onEvent(eventType: Int, params: Bundle?) {}

  override fun onPartialResults(partialResults: Bundle?) {
    if (!interimResultsEnabled) return

    val text = partialResults
      ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
      ?.firstOrNull()
      .orEmpty()

    if (text.isNotEmpty()) {
      emitEvent("onSpeechResult", text, false)
    }
  }

  override fun onResults(results: Bundle?) {
    val text = results
      ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
      ?.firstOrNull()
      .orEmpty()

    emitEvent("onSpeechResult", text, true)

    listening = false
    destroyRecognizer()
    emitEvent("onSpeechEnd")
  }

  override fun onError(error: Int) {
    val message = when (error) {
      SpeechRecognizer.ERROR_AUDIO -> "Audio recording error"
      SpeechRecognizer.ERROR_CLIENT -> "Speech recognition client error"
      SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ->
        "Microphone permission denied"
      SpeechRecognizer.ERROR_NETWORK -> "Network error"
      SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "Network timeout"
      SpeechRecognizer.ERROR_NO_MATCH -> "No speech recognized"
      SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "Recognizer is busy"
      SpeechRecognizer.ERROR_SERVER -> "Speech recognition server error"
      SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "No speech detected"
      else -> "Speech recognition failed: $error"
    }

    listening = false
    destroyRecognizer()

    emitEvent(
      "onSpeechError",
      "",
      true,
      "E_RECOGNITION",
      message
    )

    emitEvent("onSpeechEnd")
  }

  private fun emitEvent(
    eventName: String,
    value: String = "",
    isFinal: Boolean = false,
    code: String = "",
    message: String = ""
  ) {
    val payload = Arguments.createMap().apply {
      putString("value", value)
      putBoolean("isFinal", isFinal)
      putString("code", code)
      putString("message", message)
    }

    when (eventName) {
      "onSpeechStart" -> emitOnSpeechStart()
      "onSpeechResult" -> emitOnSpeechResult(payload)
      "onSpeechEnd" -> emitOnSpeechEnd()
      "onSpeechError" -> emitOnSpeechError(payload)
    }
  }

  private fun destroyRecognizer() {
    recognizer?.destroy()
    recognizer = null
  }

  override fun invalidate() {
    UiThreadUtil.runOnUiThread {
      recognizer?.cancel()
      destroyRecognizer()
      listening = false
    }
    super.invalidate()
  }

  companion object {
    const val NAME = "VoiceSearchbar"
  }
}
