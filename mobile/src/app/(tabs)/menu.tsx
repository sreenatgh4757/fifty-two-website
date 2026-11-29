import { router, useLocalSearchParams } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, SectionList, StyleSheet, TextInput, View, type ListViewToken, type ScrollViewInstance, type SectionListInstance, type TextInputInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddControl } from '@/components/AddControl';
import { CartBar } from '@/components/CartBar';
import { Icon } from '@/components/Icon';
import { Illustration } from '@/components/Illustration';
import { T } from '@/components/T';
import { Tap } from '@/components/Tap';
import { CATEGORIES, ITEMS, money, type CategoryId, type Item } from '@/data/menu';
import { selectCount, useOrder } from '@/store/order';
import { color, font, radius, space } from '@/theme';

type Section = { id: CategoryId; title: string; data: Item[] };

const openItem = (id: string) => router.push({ pathname: '/item/[id]', params: { id } });

export default function Menu() {
  const params = useLocalSearchParams<{ cat?: string; focus?: string }>();
  const [query, setQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [active, setActive] = useState<CategoryId>('signature');
  const list = useRef<SectionListInstance>(null);
  const tabs = useRef<ScrollViewInstance>(null);
  const tabX = useRef<Record<string, number>>({});
  const input = useRef<TextInputInstance>(null);
  const count = useOrder(selectCount);

  const sections = useMemo<Section[]>(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map(c => ({
      id: c.id,
      title: c.name,
      data: ITEMS.filter(it => it.cat === c.id
        && (!q || `${it.name} ${it.desc ?? ''}`.toLowerCase().includes(q))
        && (!vegOnly || !!it.diet)),
    })).filter(s => s.data.length);
  }, [query, vegOnly]);

  const jumpTo = useCallback((id: string) => {
    const i = sections.findIndex(s => s.id === id);
    if (i < 0) return;
    setActive(id as CategoryId);
    list.current?.scrollToLocation({ sectionIndex: i, itemIndex: 0, viewOffset: 0, viewPosition: 0, animated: true });
  }, [sections]);

  // Coming from a Home category tile or the search button.
  useEffect(() => { if (params.cat) setTimeout(() => jumpTo(params.cat!), 50); }, [params.cat]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (params.focus) setTimeout(() => input.current?.focus(), 250); }, [params.focus]);

  // Keep the active category tab in view as the list scrolls (scroll-spy).
  useEffect(() => {
    const x = tabX.current[active];
    if (x != null) tabs.current?.scrollTo({ x: Math.max(0, x - 20), animated: true });
  }, [active]);

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems.find(v => v.section);
    if (first?.section) setActive((first.section as Section).id);
  }, []);
  const [viewability] = useState({ itemVisiblePercentThreshold: 60 });

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.head}>
        <T variant="title" accessibilityRole="header">Menu</T>
        <Tap style={styles.iconbtn} onPress={() => router.navigate('/order')} accessibilityRole="button" accessibilityLabel={count ? `Your order, ${count} items` : 'Your order'}>
          <Icon name="bag" />
          {count ? <View style={styles.badge}><T variant="meta" tone="#fff" style={{ fontFamily: font.bold, fontSize: 11 }}>{count}</T></View> : null}
        </Tap>
      </View>

      <View style={styles.wrap}>
        <T variant="small" tone={color.ink2}>Breakfast is served all day. Coffee by Bad Hand.</T>
        <View style={styles.search}>
          <Icon name="search" color={color.copper} />
          <TextInput
            ref={input}
            value={query}
            onChangeText={setQuery}
            placeholder="Search coffee, breakfast, tea…"
            placeholderTextColor={color.ink3}
            accessibilityLabel="Search the menu"
            returnKeyType="search"
            autoCorrect={false}
            style={styles.input}
          />
          {query ? (
            <Tap style={styles.clear} onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search">
              <Icon name="x" color={color.ink3} />
            </Tap>
          ) : null}
        </View>
        <Tap
          style={[styles.fchip, vegOnly && styles.fchipOn]}
          onPress={() => setVegOnly(v => !v)}
          accessibilityRole="switch"
          accessibilityState={{ checked: vegOnly }}
          accessibilityLabel="Vegetarian and vegan only">
          <View style={styles.diet}><T variant="meta" tone={color.green} style={{ fontFamily: font.bold, fontSize: 11 }}>V</T></View>
          <T variant="small" tone={vegOnly ? color.green : color.ink} style={{ fontFamily: font.medium }}>Vegetarian &amp; vegan</T>
        </Tap>
      </View>

      <View style={styles.tabsBar}>
        <ScrollView ref={tabs} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8 }} accessibilityRole="tablist">
          {sections.map(s => {
            const on = s.id === active;
            const short = CATEGORIES.find(c => c.id === s.id)!.short;
            return (
              <Tap key={s.id} onLayout={e => { tabX.current[s.id] = e.nativeEvent.layout.x; }} onPress={() => jumpTo(s.id)} style={styles.tab}
                accessibilityRole="tab" accessibilityState={{ selected: on }} pressedScale={1}>
                <T variant="label" tone={on ? color.ink : color.ink3} style={{ fontFamily: on ? font.semibold : font.medium }}>{short}</T>
                <View style={[styles.ind, { opacity: on ? 1 : 0 }]} />
              </Tap>
            );
          })}
        </ScrollView>
      </View>

      <SectionList
        ref={list}
        sections={sections}
        keyExtractor={it => it.id}
        renderItem={({ item }) => <MenuRow item={item} />}
        renderSectionHeader={({ section }) => (
          <View style={styles.sec}>
            <T variant="heading" accessibilityRole="header" style={{ fontFamily: font.bold }}>{section.title}</T>
            <T variant="small" tone={color.ink3} style={{ fontFamily: font.medium }}>{section.data.length}</T>
          </View>
        )}
        stickySectionHeadersEnabled={false}
        initialNumToRender={ITEMS.length}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={viewability}
        onScrollToIndexFailed={() => {}}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 110 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Illustration name="flatwhite" size={120} round />
            <T variant="item">Nothing matches “{query || 'vegetarian'}”</T>
            <T variant="small" tone={color.ink2}>Try another word, like latte or eggs.</T>
          </View>
        }
        ListFooterComponent={
          <T variant="small" tone={color.ink2} style={styles.note}>
            From lunch to dinner we also serve burgers, ciabattas, wraps and tapas. Please tell us about any allergies before you order.
          </T>
        }
      />
      <CartBar />
    </SafeAreaView>
  );
}

const MenuRow = memo(function MenuRow({ item }: { item: Item }) {
  if (!item.ill) {
    return (
      <View style={[styles.row, styles.compact]}>
        <View style={{ flex: 1 }}>
          <T variant="item">{item.name}</T>
          <T variant="label" style={{ fontSize: 15 }}>{item.price == null ? 'Ask in store' : money(item.price)}</T>
        </View>
        <AddControl item={item} />
      </View>
    );
  }
  return (
    <View style={styles.row}>
      <Tap style={{ flex: 1, gap: 5 }} pressedScale={0.99} onPress={() => openItem(item.id)} accessibilityRole="button" accessibilityHint={item.extras ? 'Opens details and extras' : 'Opens details'}>
        {item.diet || item.tag ? (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            {item.diet ? <View style={styles.diet}><T variant="meta" tone={color.green} style={{ fontFamily: font.bold, fontSize: 11 }}>{item.diet}</T></View> : null}
            {item.tag ? <T variant="meta" tone={color.copper} style={{ fontFamily: font.semibold }}>{item.tag}</T> : null}
          </View>
        ) : null}
        <T variant="item">{item.name}</T>
        <T variant="label" style={{ fontSize: 15 }}>{item.price == null ? 'Ask in store' : money(item.price)}</T>
        {item.desc ? <T variant="small" tone={color.ink2} numberOfLines={2}>{item.desc}</T> : null}
        {item.extras ? <T variant="meta" tone={color.copper} style={{ fontFamily: font.semibold, fontSize: 12.5 }}>Add extras</T> : null}
      </Tap>
      <View style={{ width: 112, alignItems: 'center' }}>
        <Tap onPress={() => openItem(item.id)} accessible={false} pressedScale={0.97}>
          <Illustration name={item.ill} size={112} />
        </Tap>
        <View style={{ marginTop: -16 }}><AddControl item={item} /></View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.gutter, minHeight: 60 },
  wrap: { paddingHorizontal: space.gutter, paddingBottom: 6 },
  iconbtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.bg2, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 0, right: -2, minWidth: 19, height: 19, paddingHorizontal: 5, borderRadius: 10, backgroundColor: color.copper, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  search: { marginTop: 12, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, borderRadius: radius.md, backgroundColor: color.bg2, borderWidth: 1.5, borderColor: color.line },
  input: { flex: 1, minHeight: 48, fontFamily: font.regular, fontSize: 16, color: color.ink },
  clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  fchip: { alignSelf: 'flex-start', marginTop: 10, minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1.5, borderColor: color.line, backgroundColor: '#fff' },
  fchipOn: { borderColor: color.green, backgroundColor: color.greenBg },
  diet: { minWidth: 26, height: 20, paddingHorizontal: 6, borderRadius: 6, backgroundColor: color.greenBg, alignItems: 'center', justifyContent: 'center' },
  tabsBar: { borderBottomWidth: 1, borderBottomColor: color.line },
  tab: { minHeight: 48, paddingHorizontal: 12, justifyContent: 'center' },
  ind: { position: 'absolute', left: 12, right: 12, bottom: 0, height: 3, borderTopLeftRadius: 3, borderTopRightRadius: 3, backgroundColor: color.copper },
  sec: { flexDirection: 'row', alignItems: 'baseline', gap: 8, paddingHorizontal: space.gutter, paddingTop: 26 },
  row: { flexDirection: 'row', gap: 16, marginHorizontal: space.gutter, paddingTop: 20, paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: '#F0E9E2' },
  compact: { alignItems: 'center', paddingTop: 14, paddingBottom: 14 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 48, paddingHorizontal: 24 },
  note: { margin: space.gutter, marginTop: 28, padding: 16, borderRadius: radius.md, backgroundColor: color.bg2 },
});
