import { Redirect } from 'expo-router';

// Never shown: the Story tab opens /story. This covers anyone landing on the URL directly.
export default function StoryTab() {
  return <Redirect href="/story" />;
}
