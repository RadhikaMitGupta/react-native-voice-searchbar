#import "VoiceSearchbar.h"

@interface VoiceSearchbar ()
@property(nonatomic, strong) AVAudioEngine *audioEngine;
@property(nonatomic, strong) SFSpeechRecognizer *speechRecognizer;
@property(nonatomic, strong) SFSpeechAudioBufferRecognitionRequest *recognitionRequest;
@property(nonatomic, strong) SFSpeechRecognitionTask *recognitionTask;
@property(nonatomic, copy) RCTPromiseResolveBlock startResolve;
@property(nonatomic, copy) RCTPromiseRejectBlock startReject;
@property(nonatomic, assign) BOOL isListening;
@property(nonatomic, assign) BOOL interimResults;
@end

@implementation VoiceSearchbar

- (void)startListening:(NSString *)language
        interimResults:(BOOL)interimResults
               resolve:(RCTPromiseResolveBlock)resolve
                reject:(RCTPromiseRejectBlock)reject
{
  if (self.isListening || self.startResolve != nil) {
    reject(@"E_BUSY", @"Speech recognition is already running", nil);
    return;
  }

  NSLocale *locale = [[NSLocale alloc] initWithLocaleIdentifier:language];
  self.speechRecognizer = [[SFSpeechRecognizer alloc] initWithLocale:locale];
  if (self.speechRecognizer == nil || !self.speechRecognizer.isAvailable) {
    reject(@"E_UNAVAILABLE", @"Speech recognition is unavailable for this language", nil);
    return;
  }

  self.startResolve = resolve;
  self.startReject = reject;
  self.interimResults = interimResults;
  [self startAudioRecognition];
}

- (void)startAudioRecognition
{
  NSError *audioError = nil;
  AVAudioSession *session = [AVAudioSession sharedInstance];
  [session setCategory:AVAudioSessionCategoryRecord
                  mode:AVAudioSessionModeMeasurement
               options:AVAudioSessionCategoryOptionDuckOthers
                 error:&audioError];
  if (audioError != nil) {
    [self failToStart:audioError];
    return;
  }
  [session setActive:YES withOptions:AVAudioSessionSetActiveOptionNotifyOthersOnDeactivation error:&audioError];
  if (audioError != nil) {
    [self failToStart:audioError];
    return;
  }

  self.audioEngine = [[AVAudioEngine alloc] init];
  self.recognitionRequest = [[SFSpeechAudioBufferRecognitionRequest alloc] init];
  self.recognitionRequest.shouldReportPartialResults = self.interimResults;
  self.recognitionRequest.taskHint = SFSpeechRecognitionTaskHintSearch;

  AVAudioInputNode *input = self.audioEngine.inputNode;
  AVAudioFormat *format = [input outputFormatForBus:0];
  __weak typeof(self) weakSelf = self;
  [input installTapOnBus:0 bufferSize:1024 format:format
                   block:^(AVAudioPCMBuffer *buffer, AVAudioTime *when) {
    [weakSelf.recognitionRequest appendAudioPCMBuffer:buffer];
  }];

  self.recognitionTask = [self.speechRecognizer recognitionTaskWithRequest:self.recognitionRequest
                                                              resultHandler:^(SFSpeechRecognitionResult *result, NSError *error) {
    VoiceSearchbar *strongSelf = weakSelf;
    if (strongSelf == nil || !strongSelf.isListening) return;
    if (error != nil) {
      [strongSelf finishWithError:@"E_RECOGNITION" message:error.localizedDescription];
      return;
    }
    if (result != nil && (strongSelf.interimResults || result.isFinal)) {
      [strongSelf emitOnSpeechResult:@{
        @"value": result.bestTranscription.formattedString ?: @"",
        @"isFinal": @(result.isFinal)
      }];
    }
    if (result.isFinal) [strongSelf finishListening];
  }];

  [self.audioEngine prepare];
  NSError *engineError = nil;
  if (![self.audioEngine startAndReturnError:&engineError]) {
    [self failToStart:engineError];
    return;
  }

  self.isListening = YES;
  [self emitOnSpeechStart];
  RCTPromiseResolveBlock resolve = self.startResolve;
  self.startResolve = nil;
  self.startReject = nil;
  resolve(nil);
}

- (void)stopListening
{
  if (!self.isListening) return;
  [self.audioEngine stop];
  [self.audioEngine.inputNode removeTapOnBus:0];
  [self.recognitionRequest endAudio];
}

- (void)cancelListening
{
  if (!self.isListening && self.startResolve == nil) return;
  self.isListening = NO;
  [self cleanUp];
  RCTPromiseRejectBlock reject = self.startReject;
  self.startResolve = nil;
  self.startReject = nil;
  if (reject != nil) reject(@"E_CANCELLED", @"Speech recognition was cancelled", nil);
  [self emitOnSpeechEnd];
}

- (void)isAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  SFSpeechRecognizer *recognizer = [[SFSpeechRecognizer alloc] initWithLocale:[NSLocale currentLocale]];
  resolve(@(recognizer != nil && recognizer.isAvailable));
}

- (void)requestPermissions:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  dispatch_group_t group = dispatch_group_create();
  __block BOOL speechGranted = NO;
  __block BOOL microphoneGranted = NO;
  dispatch_group_enter(group);
  [SFSpeechRecognizer requestAuthorization:^(SFSpeechRecognizerAuthorizationStatus status) {
    speechGranted = status == SFSpeechRecognizerAuthorizationStatusAuthorized;
    dispatch_group_leave(group);
  }];
  dispatch_group_enter(group);
  [[AVAudioSession sharedInstance] requestRecordPermission:^(BOOL granted) {
    microphoneGranted = granted;
    dispatch_group_leave(group);
  }];
  dispatch_group_notify(group, dispatch_get_main_queue(), ^{
    resolve(@(speechGranted && microphoneGranted));
  });
}

- (void)failToStart:(NSError *)error
{
  RCTPromiseRejectBlock reject = self.startReject;
  self.startResolve = nil;
  self.startReject = nil;
  self.isListening = NO;
  [self cleanUp];
  if (reject != nil) reject(@"E_AUDIO", error.localizedDescription ?: @"Could not start speech recognition", error);
}

- (void)finishListening
{
  if (!self.isListening) return;
  self.isListening = NO;
  [self cleanUp];
  [self emitOnSpeechEnd];
}

- (void)finishWithError:(NSString *)code message:(NSString *)message
{
  if (!self.isListening) return;
  self.isListening = NO;
  [self cleanUp];
  [self emitOnSpeechError:@{@"code": code, @"message": message ?: @"Speech recognition failed"}];
  [self emitOnSpeechEnd];
}

- (void)cleanUp
{
  AVAudioEngine *engine = self.audioEngine;
  SFSpeechRecognitionTask *task = self.recognitionTask;
  self.audioEngine = nil;
  self.recognitionRequest = nil;
  self.recognitionTask = nil;
  [engine stop];
  if (engine.inputNode != nil) [engine.inputNode removeTapOnBus:0];
  [task cancel];
  [[AVAudioSession sharedInstance] setActive:NO
                                 withOptions:AVAudioSessionSetActiveOptionNotifyOthersOnDeactivation
                                       error:nil];
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeVoiceSearchbarSpecJSI>(params);
}

+ (NSString *)moduleName
{
  return @"VoiceSearchbar";
}

@end
