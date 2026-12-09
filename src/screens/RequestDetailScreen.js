import { ScrollView, StyleSheet } from "react-native";
import LeaveDetails from "../components/LeaveDetails";

export default function RequestDetailScreen({ route }) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <LeaveDetails request={route.params.request} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
});
