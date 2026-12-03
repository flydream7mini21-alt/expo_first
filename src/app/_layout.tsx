import { Drawer } from "expo-router/drawer";

export default function Layout() {
  return (
    <Drawer
      screenOptions={{
        headerTitleAlign: "center",
        headerStyle: { backgroundColor: "#ffffff" },
        headerTintColor: "#1f2937",
        drawerActiveTintColor: "#2563eb",
        drawerActiveBackgroundColor: "#eff6ff",
        drawerLabelStyle: { fontSize: 15 },
        drawerItemStyle: { borderRadius: 10, marginHorizontal: 8 },
        swipeEnabled: true,
      }}
    >
      <Drawer.Screen
        name="index"
        options={{ title: "ホーム", drawerLabel: "ホーム" }}
      />
      <Drawer.Screen
        name="select_top1"
        options={{ title: "予定の管理", drawerLabel: "予定の管理" }}
      />
      <Drawer.Screen
        name="report"
        options={{ title: "選考状況", drawerLabel: "選考状況" }}
      />
      <Drawer.Screen
        name="report_list"
        options={{ title: "応募先一覧", drawerLabel: "応募先一覧" }}
      />
      <Drawer.Screen
        name="home"
        options={{ title: "ホーム", drawerItemStyle: { display: "none" } }}
      />
      <Drawer.Screen
        name="add"
        options={{ title: "予定を追加", drawerItemStyle: { display: "none" } }}
      />
      <Drawer.Screen
        name="add_complete"
        options={{ title: "登録完了", drawerItemStyle: { display: "none" } }}
      />
      <Drawer.Screen
        name="edit"
        options={{ title: "記録を編集", drawerItemStyle: { display: "none" } }}
      />
      <Drawer.Screen
        name="edit_detail"
        options={{ title: "記録の詳細", drawerItemStyle: { display: "none" } }}
      />
    </Drawer>
  );
}
