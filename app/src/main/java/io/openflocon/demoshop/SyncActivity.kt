package io.openflocon.demoshop

import android.graphics.Color
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import androidx.activity.ComponentActivity
import io.openflocon.demoshop.data.BASE_URL
import io.openflocon.demoshop.data.Graph
import kotlinx.coroutines.launch
import okhttp3.Request

/**
 * Sync marker for filming: `adb shell am start -a android.intent.action.VIEW -d floconshop://sync`.
 * Issues `GET sync.json` through the shared OkHttp client (Flocon logs the row when the response
 * lands), and shows a full-white screen for 200 ms at that same instant, so the flash on the device
 * recording and the new row in Flocon coincide. The screen is black until then (and for at most 1.5 s
 * if the call hangs), which makes the flash trivial to detect.
 */
class SyncActivity : ComponentActivity() {
    private val view by lazy { View(this).apply { setBackgroundColor(Color.BLACK) } }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Graph.init(applicationContext)
        setContentView(view)
        val main = Handler(Looper.getMainLooper())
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
            main.post(::flash)
        }
    }
}
