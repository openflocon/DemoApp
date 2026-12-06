package io.openflocon.demoshop.data

import android.content.Context
import android.content.SharedPreferences
import androidx.room.Room
import coil3.ImageLoader
import coil3.network.okhttp.OkHttpNetworkFetcherFactory
import io.github.openflocon.flocon.okhttp.FloconOkhttpInterceptor
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory

/** Tiny service locator: one OkHttpClient shared by Retrofit and Coil. */
object Graph {
    val appScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    lateinit var prefs: SharedPreferences
        private set
    lateinit var okHttp: OkHttpClient
        private set
    lateinit var api: ShopApi
        private set
    lateinit var database: ShopDatabase
        private set
    lateinit var imageLoader: ImageLoader
        private set
    lateinit var premium: PremiumRepository
        private set

    private var initialized = false

    fun init(context: Context) {
        if (initialized) return
        initialized = true
        val app = context.applicationContext
        prefs = app.getSharedPreferences("user_prefs", Context.MODE_PRIVATE).also { it.ensureDefaults() }
        premium = PremiumRepository(prefs)

        okHttp = OkHttpClient.Builder()
            .addInterceptor(FloconOkhttpInterceptor())
            .build()

        val json = Json { ignoreUnknownKeys = true }
        api = Retrofit.Builder()
            .baseUrl(BASE_URL)
            .client(okHttp)
            .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
            .build()
            .create(ShopApi::class.java)

        database = Room.databaseBuilder(app, ShopDatabase::class.java, ShopDatabase.NAME)
            .addCallback(ShopDatabase.seed)
            .build()

        imageLoader = ImageLoader.Builder(app)
            .components { add(OkHttpNetworkFetcherFactory(callFactory = { okHttp })) }
            .build()

        // Open the database right away so shop.db exists (and is seeded) for Flocon to list.
        appScope.launchSafely { database.openHelper.writableDatabase }
    }

    private fun CoroutineScope.launchSafely(block: suspend () -> Unit) {
        this.launch { runCatching { block() } }
    }
}
