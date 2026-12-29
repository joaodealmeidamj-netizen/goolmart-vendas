import { Tabs } from "expo-router/js-tabs";

import { GoolmartTabBar } from "@/components/goolmart-tab-bar";
import { countItems } from "@/lib/cart";
import { useShop } from "@/lib/shop";
import { tabs } from "@/lib/tabs";

export default function TabsLayout() {
  const inCart = countItems(useShop().cart);
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <GoolmartTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.title, tabBarBadge: tab.name === "cart" && inCart > 0 ? inCart : undefined }}
        />
      ))}
    </Tabs>
  );
}
