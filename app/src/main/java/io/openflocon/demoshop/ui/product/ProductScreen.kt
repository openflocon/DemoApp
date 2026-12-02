package io.openflocon.demoshop.ui.product

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AddShoppingCart
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import coil3.compose.AsyncImage
import io.openflocon.demoshop.data.CartItem
import io.openflocon.demoshop.data.Graph
import io.openflocon.demoshop.data.ProductDetail
import io.openflocon.demoshop.data.formatPrice
import io.openflocon.demoshop.ui.ErrorState
import io.openflocon.demoshop.ui.RatingRow
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class ProductState(
    val product: ProductDetail? = null,
    val recommended: List<ProductDetail> = emptyList(),
    val loading: Boolean = true,
    val error: Boolean = false,
)

class ProductViewModel(private val id: Int) : ViewModel() {
    private val _state = MutableStateFlow(ProductState())
    val state: StateFlow<ProductState> = _state

    init { load() }

    fun load() {
        _state.value = ProductState()
        viewModelScope.launch {
            try {
                val product = Graph.api.product(id)
                _state.update { it.copy(product = product, loading = false) }
                val recs = runCatching {
                    coroutineScope {
                        Graph.api.recommendations(id).productIds.map { async { Graph.api.product(it) } }.map { it.await() }
                    }
                }.getOrDefault(emptyList())
                _state.update { it.copy(recommended = recs) }
            } catch (e: Exception) {
                _state.update { it.copy(loading = false, error = true) }
            }
        }
    }

    fun addToCart(p: ProductDetail) {
        viewModelScope.launch {
            val dao = Graph.database.dao()
            val existing = dao.cartItem(p.id)
            dao.upsert(CartItem(p.id, p.title, (existing?.qty ?: 0) + 1, p.price ?: 0.0))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalFoundationApi::class)
@Composable
fun ProductScreen(id: Int, onBack: () -> Unit, onProduct: (Int) -> Unit) {
    val vm: ProductViewModel = viewModel(key = "product-$id", factory = object : androidx.lifecycle.ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T = ProductViewModel(id) as T
    })
    val state by vm.state.collectAsStateWithLifecycle()
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {},
                navigationIcon = { IconButton(onBack) { Icon(Icons.AutoMirrored.Filled.ArrowBack, "Retour") } },
            )
        },
        snackbarHost = { SnackbarHost(snackbar) },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding)) {
            val p = state.product
            when {
                state.loading -> CircularProgressIndicator(Modifier.align(Alignment.Center))
                p == null || state.error -> ErrorState("Impossible de charger ce produit.", vm::load)
                else -> Column(Modifier.verticalScroll(rememberScrollState())) {
                    val pager = rememberPagerState { p.images.size.coerceAtLeast(1) }
                    HorizontalPager(pager, Modifier.fillMaxWidth().aspectRatio(1f)) { page ->
                        AsyncImage(p.images.getOrNull(page), p.title, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                    }
                    Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(p.brand.uppercase(), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.secondary)
                        Text(p.title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                        RatingRow(p.rating)
                        Text(formatPrice(p.price, p.currency), style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                        Text(
                            if (p.stock > 0) "En stock (${p.stock} disponibles)" else "Rupture de stock",
                            style = MaterialTheme.typography.bodyMedium,
                            color = if (p.stock > 0) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.error,
                        )
                        p.seller?.let { Text("Vendu par ${it.name}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary) }
                        Button(
                            onClick = { vm.addToCart(p); scope.launch { snackbar.showSnackbar("Ajouté au panier") } },
                            enabled = p.stock > 0,
                            modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
                        ) {
                            Icon(Icons.Filled.AddShoppingCart, null)
                            Text("Ajouter au panier", Modifier.padding(start = 8.dp))
                        }
                    }
                    if (state.recommended.isNotEmpty()) {
                        Text("Vous aimerez aussi", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(horizontal = 20.dp))
                        LazyRow(
                            contentPadding = androidx.compose.foundation.layout.PaddingValues(20.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            items(state.recommended, key = { it.id }) { r ->
                                Column(Modifier.width(140.dp).clickable { onProduct(r.id) }) {
                                    AsyncImage(
                                        r.images.firstOrNull(), r.title,
                                        Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(12.dp)),
                                        contentScale = ContentScale.Crop,
                                    )
                                    Text(r.title, style = MaterialTheme.typography.bodySmall, maxLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(top = 6.dp))
                                    Text(formatPrice(r.price, r.currency), style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
