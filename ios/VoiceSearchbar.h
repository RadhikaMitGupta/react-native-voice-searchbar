#import <AVFoundation/AVFoundation.h>
#import <Speech/Speech.h>
#import <VoiceSearchbarSpec/VoiceSearchbarSpec.h>

@interface VoiceSearchbar : NativeVoiceSearchbarSpecBase <NativeVoiceSearchbarSpec, SFSpeechRecognitionTaskDelegate>
@end
