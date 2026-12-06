package io.openflocon.demoshop.data

import retrofit2.http.GET
import retrofit2.http.Path

/** Base URL, single source of truth for the whole app. */
const val BASE_URL = "https://openflocon.github.io/DemoApp/api/dist/"

interface ShopApi {
    @GET("products/page-{page}.json")
    suspend fun page(@Path("page") page: Int): ProductPage

    @GET("products/{id}.json")
    suspend fun product(@Path("id") id: Int): ProductDetail

    @GET("recommendations/{id}.json")
    suspend fun recommendations(@Path("id") id: Int): Recommendations

    @GET("user/me.json")
    suspend fun me(): User
}
