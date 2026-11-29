import { Link, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { color, space } from '@/theme';

import { Icon } from './Icon';
import { T } from './T';
import { Tap } from './Tap';

export function SectionHead({ title, link, linkLabel }: { title: string; link?: Href; linkLabel?: string }) {
  return (
    <View style={styles.row}>
      <T variant="heading" accessibilityRole="header" style={{ flexShrink: 1 }}>{title}</T>
      {link && linkLabel ? (
        <Link href={link} asChild>
          <Tap style={styles.link} accessibilityRole="link">
            <T variant="label" tone={color.copper}>{linkLabel}</T>
            <Icon name="chev" size={18} color={color.copper} />
          </Tap>
        </Link>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingHorizontal: space.gutter, marginTop: 34, marginBottom: 14 },
  link: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 2, justifyContent: 'flex-end' },
});
