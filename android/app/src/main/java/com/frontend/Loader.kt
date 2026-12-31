package com.frontend

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.Animatable
import android.widget.ImageView
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp

/** Plays one of the animated drawables made by tools/make-loaders.js. */
class LoaderView(context: Context) : ImageView(context) {
  fun play(name: String?) {
    val (drawable, background) =
        when (name) {
          "open" -> R.drawable.loader_open to "#14120F"
          "spinner" -> R.drawable.loader_spinner to null
          else -> R.drawable.loader_loading to "#14120F"
        }
    // Fills whatever the drawing does not cover on a phone of another shape.
    setBackgroundColor(background?.let(Color::parseColor) ?: Color.TRANSPARENT)
    setImageResource(drawable)
    (this.drawable as Animatable).start()
  }

  // A screen that was covered and comes back would otherwise stay still.
  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    (drawable as? Animatable)?.start()
  }
}

class LoaderManager : SimpleViewManager<LoaderView>() {
  override fun getName() = "LinkRideLoader"

  override fun createViewInstance(context: ThemedReactContext) = LoaderView(context)

  @ReactProp(name = "animation")
  fun setAnimation(view: LoaderView, animation: String?) = view.play(animation)
}
