import React from 'react';
import { View, Text, ScrollView, useWindowDimensions, RefreshControl } from 'react-native';
import { TabView } from 'react-native-tab-view';
import SearchHeader from '../components/SearchHeader';
import Tabs from 'components/Tabs';
import ItemCard from 'components/ItemCard';
import ItemCardSkeleton from 'components/Skeletons/ItemCardSkeleton';
import FloatingActions from 'components/FloatingActions';
import { useNavigation } from '@react-navigation/native';
import { ContactInfo } from './CreatePostScreen';

type TabTitle = 'Lost' | 'Found';

const API_URL = 'http://192.168.100.102:8000';

/** ---------- ListRoute handles fetching per tab ---------- */
const ListRoute = React.memo(function ListRoute({
  type,
  searchQuery,
  onChangeSearch,
  filters,
  setFilters,
  sortOption,
  onSortToggle,
}: {
  type: TabTitle;
  searchQuery: string;
  onChangeSearch: (t: string) => void;
  filters: { Lost: Record<string, any>; Found: Record<string, any> };
  setFilters: React.Dispatch<
    React.SetStateAction<{ Lost: Record<string, any>; Found: Record<string, any> }>
  >;
  sortOption: 'Newest to Oldest' | 'Oldest to Newest';
  onSortToggle: () => void;
}) {
  const [posts, setPosts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const fetchPosts = async () => {
    try {
      const resPosts = await fetch(`${API_URL}/api/posts/`);
      const postsData = await resPosts.json();
      const postsArray = Array.isArray(postsData) ? postsData : [];

      const postsWithImages = postsArray.map((p) => ({
        ...p,
        images: Array.isArray(p.image_urls) ? p.image_urls : [],
        contact: {
          phone: p.contact_phone,
          facebook: p.contact_facebook,
          instagram: p.contact_instagram,
        } as ContactInfo,
      }));

      setPosts(postsWithImages);
    } catch (err) {
      console.warn('Fetch error', err);
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  React.useEffect(() => {
    fetchPosts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const filteredItems = posts
    .filter((item) => item.type === type)
    .filter((item) => {
      const selectedCategory = filters[type]['Category'];
      if (selectedCategory && typeof selectedCategory === 'object') {
        return item.category === selectedCategory.label;
      }
      return true;
    })
    .filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOption === 'Newest to Oldest' ? dateB - dateA : dateA - dateB;
    });

  const navigation = useNavigation<any>();
  const goToCreatePost = () => navigation.navigate('CreatePost');

  return (
    <>
      <ScrollView
        className="flex-1 bg-lightBg dark:bg-stone-950"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[type === 'Lost' ? '#3b82f6' : '#f97316']}
            tintColor={type === 'Lost' ? '#3b82f6' : '#f97316'}
          />
        }
        keyboardShouldPersistTaps="handled">
        <SearchHeader
          value={searchQuery}
          onChange={onChangeSearch}
          tab={type}
          selectedValues={filters[type]}
          onFilterChange={(newFilters) => setFilters((prev) => ({ ...prev, [type]: newFilters }))}
          sortOption={sortOption}
          onSortToggle={onSortToggle}
        />

        <View className="mt-4">
          {loading ? (
            <>
              <ItemCardSkeleton />
              <ItemCardSkeleton />
              <ItemCardSkeleton />
            </>
          ) : filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                id={item.id}
                type={item.type}
                title={item.title}
                description={item.description}
                images={item.images}
                category={item.category}
                city={item.city}
                ownerName={item.owner}
                contact={item.contact}
                date={item.date}
                reward_offered={item.rewardOffered}
              />
            ))
          ) : (
            <Text className="mt-10 text-center text-gray-500 dark:text-gray-400">
              No {type} posts found.
            </Text>
          )}
        </View>
      </ScrollView>
      <FloatingActions onThemeToggle={() => {}} onCreatePost={goToCreatePost} />
    </>
  );
});

/** ---------- BrowseScreen ---------- */
export default function BrowseScreen() {
  const layout = useWindowDimensions();
  const [index, setIndex] = React.useState(0);
  const [routes] = React.useState([
    { key: 'lost', title: 'Lost' as TabTitle },
    { key: 'found', title: 'Found' as TabTitle },
  ]);

  const [searchQuery, setSearchQuery] = React.useState('');
  const [filters, setFilters] = React.useState<{
    Lost: Record<string, any>;
    Found: Record<string, any>;
  }>({
    Lost: {},
    Found: {},
  });
  const [sortOption, setSortOption] = React.useState<'Newest to Oldest' | 'Oldest to Newest'>(
    'Newest to Oldest'
  );

  const currentTab = routes[index].title;

  const renderScene = React.useCallback(
    ({ route }: { route: { key: string; title: TabTitle } }) => {
      const type = route.title;
      return (
        <ListRoute
          type={type}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          filters={filters}
          setFilters={setFilters}
          sortOption={sortOption}
          onSortToggle={() =>
            setSortOption((prev) =>
              prev === 'Newest to Oldest' ? 'Oldest to Newest' : 'Newest to Oldest'
            )
          }
        />
      );
    },
    [searchQuery, filters, sortOption]
  );

  return (
    <View className="flex-1 bg-lightBg dark:bg-darkBg">
      <Tabs
        active={currentTab}
        onSwitch={(value) => {
          const newIndex = routes.findIndex((r) => r.title === value);
          if (newIndex !== -1) setIndex(newIndex);
        }}
      />
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        swipeEnabled
        renderTabBar={() => null}
        lazy
      />
    </View>
  );
}
