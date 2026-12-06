package io.openflocon.demoshop

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import coil3.request.CachePolicy
import coil3.request.ImageRequest
import io.openflocon.demoshop.data.Graph
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit

/**
 * Debug only. Loads the 3 catalog pages, the 30 product sheets with their recommendations and
 * every full image and thumbnail: well over 100 HTTP calls, for demos.
 * adb shell am broadcast -a io.openflocon.demoshop.BROWSE_ALL
 */
class BrowseAllReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val app = context.applicationContext
        Graph.init(app)
        Graph.appScope.launch {
            val gate = Semaphore(6)
            val api = Graph.api
            var calls = 0
            suspend fun <T> call(block: suspend () -> T): T? = gate.withPermit {
                runCatching { block() }.onFailure { Log.w("BrowseAll", "call failed", it) }.getOrNull().also { calls++ }
            }
            coroutineScope {
                val pages = (1..3).map { async { call { api.page(it) } } }.awaitAll().filterNotNull()
                val ids = pages.flatMap { p -> p.products.map { it.id } }
                val details = ids.map { id ->
                    async {
                        launch { call { api.recommendations(id) } }
                        call { api.product(id) }
                    }
                }.awaitAll().filterNotNull()
                launch { call { api.me() } }
                (details.flatMap { it.images } + pages.flatMap { pg -> pg.products.map { it.thumbnail } }).map { url ->
                    async {
                        call {
                            Graph.imageLoader.execute(
                                ImageRequest.Builder(app).data(url)
                                    .memoryCachePolicy(CachePolicy.DISABLED)
                                    .diskCachePolicy(CachePolicy.DISABLED)
                                    .build(),
                            )
                        }
                    }
                }.awaitAll()
            }
            Log.i("BrowseAll", "done, $calls calls issued")
        }
    }
}
