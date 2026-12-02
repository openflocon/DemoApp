package io.openflocon.demoshop.ui.account

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil3.compose.AsyncImage
import io.openflocon.demoshop.data.Graph
import io.openflocon.demoshop.data.KEY_CURRENCY
import io.openflocon.demoshop.data.KEY_IS_PREMIUM
import io.openflocon.demoshop.data.OrderEntity
import io.openflocon.demoshop.data.User
import io.openflocon.demoshop.data.formatPrice

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AccountScreen() {
    val isPremium by Graph.premium.isPremium.collectAsStateWithLifecycle(false)
    val orders by Graph.database.dao().orders().collectAsStateWithLifecycle(emptyList())
    var user by remember { mutableStateOf<User?>(null) }
    LaunchedEffect(Unit) { user = runCatching { Graph.api.me() }.getOrNull() }
    val currency = Graph.prefs.getString(KEY_CURRENCY, "EUR") ?: "EUR"

    Scaffold(topBar = { TopAppBar(title = { Text("Mon compte", fontWeight = FontWeight.Bold) }) }) { padding ->
        LazyColumn(
            Modifier.padding(padding),
            contentPadding = androidx.compose.foundation.layout.PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item { Header(user, isPremium) }
            item { if (isPremium) PremiumBenefits() else PaywallCard() }
            item { Text("Mes commandes", style = MaterialTheme.typography.titleMedium) }
            items(orders, key = { it.id }) { OrderRow(it, currency) }
            item {
                Text("Devise : $currency", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
            }
        }
    }
}

@Composable
private fun Header(user: User?, premium: Boolean) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(64.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primaryContainer), contentAlignment = Alignment.Center) {
            if (user?.avatar != null) {
                AsyncImage(user.avatar, null, Modifier.size(64.dp), contentScale = ContentScale.Crop)
            } else {
                val initials = (user?.name ?: "Alex Martin").split(" ").mapNotNull { it.firstOrNull() }.take(2).joinToString("")
                Text(initials, style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onPrimaryContainer, fontWeight = FontWeight.Bold)
            }
        }
        Column(Modifier.padding(start = 16.dp)) {
            Text(user?.name ?: "Alex Martin", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Text(user?.email ?: "alex@example.com", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.secondary)
            if (premium) {
                Text(
                    "Premium ✓",
                    Modifier.padding(top = 4.dp).clip(RoundedCornerShape(50)).background(MaterialTheme.colorScheme.primary).padding(horizontal = 10.dp, vertical = 2.dp),
                    style = MaterialTheme.typography.labelLarge,
                    color = Color.White,
                )
            }
        }
    }
}

@Composable
private fun PaywallCard() {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary)) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Go Premium — 4,99 €/month", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = Color.White)
            Text("Livraison offerte, retours 60 jours et ventes privées.", color = Color.White.copy(alpha = 0.85f))
            Button(
                onClick = { Graph.prefs.edit().putBoolean(KEY_IS_PREMIUM, true).apply() },
                modifier = Modifier.fillMaxWidth(),
            ) { Text("Essayer Premium") }
        }
    }
}

@Composable
private fun PremiumBenefits() {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer)) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text("Premium ✓", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text("✓ Livraison offerte sur toutes vos commandes")
            Text("✓ Retours gratuits sous 60 jours")
            Text("✓ Accès anticipé aux ventes privées")
        }
    }
}

@Composable
private fun OrderRow(o: OrderEntity, currency: String) {
    Card(Modifier.fillMaxWidth()) {
        Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(o.id, style = MaterialTheme.typography.titleSmall)
                Text("${o.date} · ${statusLabel(o.status)}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
            }
            Text(formatPrice(o.total, currency), fontWeight = FontWeight.Bold)
        }
    }
}

private fun statusLabel(s: String) = when (s) {
    "DELIVERED" -> "Livrée"
    "SHIPPED" -> "Expédiée"
    "PROCESSING" -> "En préparation"
    else -> s
}
