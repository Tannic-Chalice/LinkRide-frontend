package com.frontend

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil

/** Lets JavaScript say that the first screen is ready. */
class SplashModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
  override fun getName() = "Splash"

  @ReactMethod
  fun hide() {
    UiThreadUtil.runOnUiThread { (context.currentActivity as? MainActivity)?.hideSplash() }
  }
}
