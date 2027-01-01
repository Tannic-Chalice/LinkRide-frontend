package com.frontend

import com.facebook.react.uimanager.ViewManager
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.ReactApplicationContext

class LinkRidePackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext) =
      listOf(SplashModule(context), TripSharingModule(context))

  override fun createViewManagers(context: ReactApplicationContext) =
      emptyList<ViewManager<*, *>>()
}
