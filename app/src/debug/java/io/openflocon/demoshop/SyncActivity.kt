package io.openflocon.demoshop

import android.graphics.Color
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.View
import androidx.activity.ComponentActivity
import io.openflocon.demoshop.data.BASE_URL
import io.openflocon.demoshop.data.Graph
import kotlinx.coroutines.launch
import okhttp3.Request

/**
 * Debug only. Sync marker for filming: `adb shell am start -a android.intent.action.VIEW -d floconshop://sync`.
 * Issues `GET sync.json` through the shared OkHttp client (Flocon logs the row when the response lands).
 * The screen is black first (so the flash is detectable), then goes full white for 200 ms once the response
 * has landed AND the black has been shown for at least 300 ms (1.5 s max if the call hangs). The ~300 ms
 * black floor roughly matches Flocon's own render lag, so row and flash coincide on the recordings.
 */
class SyncActivity : ComponentActivity() {
    private val view by lazy { View(this).apply { setBackgroundColor(Color.BLACK) } }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Graph.init(applicationContext)
        setContentView(view)
        val main = Handler(Looper.getMainLooper())
        val start = SystemClock.uptimeMillis()
        var flashed = false
        fun flash() {
            if (flashed) return
            flashed = true
            view.setBackgroundColor(Color.WHITE)
            main.postDelayed({ finish() }, 200)
        }
        main.postDelayed(::flash, 1500)
        Graph.appScope.launch {
            runCatching { Graph.okHttp.newCall(Request.Builder().url(BASE_URL + "sync.json").build()).execute().close() }
            main.postAtTime(::flash, start + 300)
        }
    }
}
