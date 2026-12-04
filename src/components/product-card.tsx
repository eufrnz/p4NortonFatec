import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { esgotado, moeda, precoFinal, temPromo } from '@/lib/format';
import type { Produto } from '@/lib/types';

import { PressableScale } from './pressable-scale';
import { color, radius, space, type } from './theme';

export function ProductImage({ uri, style }: { uri: string | null; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.imageBox, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : (
        <Text style={styles.placeholder}>DC</Text>
      )}
    </View>
  );
}

export function PriceTag({ p, big }: { p: Produto; big?: boolean }) {
  const promo = temPromo(p);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm, flexWrap: 'wrap' }}>
      <Text style={[type.price, big && { fontSize: 24 }]}>{moeda(precoFinal(p))}</Text>
      {promo && <Text style={[type.small, styles.strike]}>{moeda(Number(p.valor))}</Text>}
    </View>
  );
}

export function ProductCard({ p, colunas = 2 }: { p: Produto; colunas?: number }) {
  const out = esgotado(p);
  return (
    <PressableScale
      scaleTo={0.98}
      containerStyle={[styles.cell, { maxWidth: `${100 / colunas}%` }]}
      onPress={() => router.push({ pathname: '/produto/[id]', params: { id: String(p.id) } })}
      accessibilityRole="button"
      accessibilityLabel={`${p.nome}, ${moeda(precoFinal(p))}${out ? ', esgotado' : ''}`}
      style={styles.card}
    >
      <View>
        <ProductImage uri={p.imageUrl} style={out && { opacity: 0.4 }} />
        <View style={styles.badges}>
          {temPromo(p) && (
            <Text style={[styles.badge, { backgroundColor: color.primary, color: color.onPrimary }]}>-{p.promo}%</Text>
          )}
          {out && <Text style={[styles.badge, { backgroundColor: color.muted, color: color.onPrimary }]}>Esgotado</Text>}
        </View>
      </View>
      <View style={styles.info}>
        {p.categoria ? <Text style={type.small} numberOfLines={1}>{p.categoria}</Text> : null}
        <Text style={styles.name} numberOfLines={2}>
          {p.nome}
        </Text>
        <PriceTag p={p} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  card: { backgroundColor: color.surface, borderRadius: radius, borderWidth: 1, borderColor: color.divider, overflow: 'hidden', marginBottom: space.md },
  imageBox: {
    aspectRatio: 4 / 5,
    backgroundColor: color.divider,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  placeholder: { color: color.faint, fontSize: 28, fontWeight: 'bold' },
  badges: { position: 'absolute', top: space.sm, left: space.sm, gap: 4, alignItems: 'flex-start' },
  badge: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  info: { padding: space.md, gap: 4 },
  name: { color: color.text, fontSize: 14, fontWeight: '600', lineHeight: 19 },
  strike: { textDecorationLine: 'line-through' },
});
