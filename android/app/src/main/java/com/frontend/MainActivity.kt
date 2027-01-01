package com.frontend

import android.graphics.Color
import android.os.Bundle
import android.os.SystemClock
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

class MainActivity : ReactActivity() {

  private var splash: LoaderView? = null
  private var splashStart = 0L

  // The splash is a native view, so it plays while JavaScript is still loading.
  override fun onCreate(savedInstanceState: Bundle?) {
    // Screens cannot be restored after Android closes the app, such as while the camera is open.
    super.onCreate(null)
    splash =
        LoaderView(this).also {
          it.play()
          // Stops touches reaching the screen underneath.
          it.isClickable = true
          addContentView(it, ViewGroup.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        }
    splashStart = SystemClock.uptimeMillis()
  }

  /** Fades the splash out, once the line has finished drawing the logo. */
  fun hideSplash() {
    val view = splash ?: return
    splash = null
    val left = splashStart + SPLASH_MS - SystemClock.uptimeMillis()
    view
        .animate()
        .alpha(0f)
        .setStartDelay(left.coerceAtLeast(0))
        .setDuration(200)
        .withEndAction {
          (view.parent as ViewGroup).removeView(view)
          window.setBackgroundDrawableResource(android.R.color.white)
          window.navigationBarColor = Color.BLACK
        }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "Frontend"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  private companion object {
    // How long loader_open takes, see tools/make-loaders.js.
    const val SPLASH_MS = 2200L
  }
}
