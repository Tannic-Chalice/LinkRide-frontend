package com.frontend

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.util.Log

/**
 * Does no work of its own: while it runs, Android keeps the process alive and lets it read the
 * location, so the JavaScript watch carries on behind Google Maps.
 */
class TripSharingService : Service() {
  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        startForeground(ID, notification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)
      } else {
        startForeground(ID, notification())
      }
    } catch (error: RuntimeException) {
      // Location permission taken away in between. The drive goes on without sharing.
      Log.w("TripSharing", "Could not start", error)
      stopSelf()
    }
    // Restarted on its own it would have no watch to keep alive.
    return START_NOT_STICKY
  }

  private fun notification(): Notification {
    val builder =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          getSystemService(NotificationManager::class.java)
              .createNotificationChannel(
                  NotificationChannel(CHANNEL, "Trip sharing", NotificationManager.IMPORTANCE_LOW))
          Notification.Builder(this, CHANNEL)
        } else {
          @Suppress("DEPRECATION") Notification.Builder(this)
        }
    val open =
        PendingIntent.getActivity(
            this, 0, packageManager.getLaunchIntentForPackage(packageName), PendingIntent.FLAG_IMMUTABLE)
    return builder
        .setSmallIcon(applicationInfo.icon)
        .setContentTitle("Sharing your location with your riders")
        .setContentIntent(open)
        .setOngoing(true)
        .build()
  }

  private companion object {
    const val ID = 1
    const val CHANNEL = "trip_sharing"
  }
}
