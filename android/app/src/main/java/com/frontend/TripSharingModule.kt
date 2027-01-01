package com.frontend

import android.content.Intent
import android.os.Build
import android.util.Log
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/** Lets JavaScript keep the drive shared while the app is in the background. */
class TripSharingModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
  override fun getName() = "TripSharing"

  private val service
    get() = Intent(context, TripSharingService::class.java)

  @ReactMethod
  fun start() {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(service)
      } else {
        context.startService(service)
      }
    } catch (error: RuntimeException) {
      // Android refuses if the app has already left the screen.
      Log.w("TripSharing", "Could not start", error)
    }
  }

  @ReactMethod
  fun stop() {
    context.stopService(service)
  }
}
