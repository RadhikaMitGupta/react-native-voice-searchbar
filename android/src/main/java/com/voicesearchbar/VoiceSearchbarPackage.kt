
package com.voicesearchbar

import com.facebook.react.BaseReactPackage
import com.facebook.react.ReactPackage
import com.facebook.react.TurboReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class VoiceSearchbarPackage : TurboReactPackage() {

  override fun getModule(
    name: String,
    reactContext: ReactApplicationContext
  ): NativeModule? {
    return if (name == VoiceSearchbarModule.NAME) {
      VoiceSearchbarModule(reactContext)
    } else {
      null
    }
  }

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider {
    return ReactModuleInfoProvider {
      mapOf(
        VoiceSearchbarModule.NAME to ReactModuleInfo(
          VoiceSearchbarModule.NAME,
          VoiceSearchbarModule.NAME,
          false,
          false,
          false,
          false,
          true
        )
      )
    }
  }
}
