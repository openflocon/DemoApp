package io.openflocon.demoshop.ui.cart

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import io.openflocon.demoshop.data.CartItem
import io.openflocon.demoshop.data.Graph
import io.openflocon.demoshop.data.OrderEntity
import io.openflocon.demoshop.data.formatPrice
import kotlinx.coroutines.launch
import java.time.LocalDate

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CartScreen() {
    val dao = Graph.database.dao()
    val items by dao.cart().collectAsStateWithLifecycle(emptyList())
    val scope = rememberCoroutineScope()
    val total = items.sumOf { it.unitPrice * it.qty }

    Scaffold(topBar = { TopAppBar(title = { Text("Mon panier", fontWeight = FontWeight.Bold) }) }) { padding ->
        if (items.isEmpty()) {
            Box(Modifier.fillMaxSize().padding(padding), contentAlignment = Alignment.Center) {
                Text("Votre panier est vide", color = MaterialTheme.colorScheme.secondary)
            }
        } else Column(Modifier.fillMaxSize().padding(padding)) {
            LazyColumn(Modifier.weight(1f), contentPadding = androidx.compose.foundation.layout.PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(items, key = { it.productId }) { item ->
                    CartRow(
                        item,
                        onQty = { q -> scope.launch { if (q <= 0) dao.remove(item.productId) else dao.upsert(item.copy(qty = q)) } },
                        onRemove = { scope.launch { dao.remove(item.productId) } },
                    )
                }
            }
            Column(Modifier.padding(16.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Total", style = MaterialTheme.typography.titleMedium)
                    Text(formatPrice(total, "EUR"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = {
                        scope.launch {
                            dao.insertOrder(OrderEntity("ord-${System.currentTimeMillis() % 100000}", LocalDate.now().toString(), total, "PROCESSING"))
                            dao.clearCart()
                        }
                    },
                    modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
                ) { Text("Commander") }
            }
        }
    }
}

@Composable
private fun CartRow(item: CartItem, onQty: (Int) -> Unit, onRemove: () -> Unit) {
    Card(Modifier.fillMaxWidth()) {
        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(item.title, style = MaterialTheme.typography.titleSmall)
                Text(formatPrice(item.unitPrice, "EUR"), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.primary)
            }
            IconButton({ onQty(item.qty - 1) }) { Icon(Icons.Filled.Remove, "Moins") }
            Text("${item.qty}", fontWeight = FontWeight.Bold)
            IconButton({ onQty(item.qty + 1) }) { Icon(Icons.Filled.Add, "Plus") }
            IconButton(onRemove) { Icon(Icons.Filled.Delete, "Supprimer") }
        }
    }
}
