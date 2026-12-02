package io.openflocon.demoshop

import android.app.Application
import coil3.ImageLoader
import coil3.PlatformContext
import coil3.SingletonImageLoader
import io.github.openflocon.flocon.FloconContext
import io.github.openflocon.flocon.database.core.FloconDatabase
import io.github.openflocon.flocon.database.room.room
import io.github.openflocon.flocon.network.core.FloconNetwork
import io.github.openflocon.flocon.plugins.sharedprefs.FloconPreferences
import io.github.openflocon.flocon.startFlocon
import io.openflocon.demoshop.data.Graph

class ShopApp : Application(), SingletonImageLoader.Factory {
    override fun onCreate() {
        super.onCreate()
        startFlocon(FloconContext(this)) {
            install(FloconNetwork)
            install(FloconPreferences)
            install(FloconDatabase) { room() }
        }
        Graph.init(this)
    }

    override fun newImageLoader(context: PlatformContext): ImageLoader = Graph.imageLoader
}
