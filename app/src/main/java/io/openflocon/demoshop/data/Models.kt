package io.openflocon.demoshop.data

import kotlinx.serialization.Serializable

@Serializable
data class ProductPage(val page: Int, val products: List<ProductSummary>)

@Serializable
data class ProductSummary(
    val id: Int,
    val title: String,
    val brand: String,
    val price: Double? = null,
    val currency: String = "EUR",
    val rating: Double = 0.0,
    val thumbnail: String,
)

@Serializable
data class Seller(val id: String, val name: String)

@Serializable
data class ProductDetail(
    val id: Int,
    val title: String,
    val brand: String,
    val price: Double? = null,
    val currency: String = "EUR",
    val rating: Double = 0.0,
    val stock: Int = 0,
    val images: List<String> = emptyList(),
    val seller: Seller? = null,
)

@Serializable
data class Recommendations(val productId: Int, val productIds: List<Int>)

@Serializable
data class User(
    val id: String,
    val name: String,
    val email: String,
    val avatar: String? = null,
    val memberSince: String = "",
    val city: String = "",
)
