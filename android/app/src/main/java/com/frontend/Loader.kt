package com.frontend

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.Animatable
import android.widget.ImageView

/** Plays the splash drawable made by tools/make-loaders.js. */
class LoaderView(context: Context) : ImageView(context) {
  fun play() {
    setBackgroundColor(Color.parseColor("#2431F5"))
    setImageResource(R.drawable.loader_open)
    (this.drawable as Animatable).start()
  }

  // A screen that was covered and comes back would otherwise stay still.
  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    (drawable as? Animatable)?.start()
  }
}
