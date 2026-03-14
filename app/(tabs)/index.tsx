import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, ScrollView } from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type items = {
  id: string;
  name: string;
  quantity: number;
  category: string;
  completed: boolean;
  price: number;
};

export default function TabOneScreen() {
  const [itemsList, setItemsList] = useState<items[]>([]);
  const [ItemsName, setItemsName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState(0);

  useEffect(() => { loadItems(); }, []);

  const loadItems = async () => {
    const saved = await AsyncStorage.getItem('items');
    if (saved) setItemsList(JSON.parse(saved));
  };

  const saveItems = async (newItems: items[]) => {
    await AsyncStorage.setItem('items', JSON.stringify(newItems));
    setItemsList(newItems);
  };

  const addItem = () => {
    if (ItemsName.trim() === "" || category.trim() === "") return;
    const newItem: items = {
      id: Date.now().toString(),
      name: ItemsName,
      quantity,
      category,
      completed: false,
      price,
    };
    saveItems([...itemsList, newItem]);
    setItemsName("");
    setQuantity(1);
    setCategory("");
    setPrice(0);
  };

  const deleteItem = (id: string) => {
    saveItems(itemsList.filter((item) => item.id !== id));
  };

  const toggleItem = (id: string) => {
    const updated = itemsList.map(item =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveItems(updated);
  };

  const clearPurchased = () => {
    saveItems(itemsList.filter(item => !item.completed));
  };

  // Total Cost
  const totalCost = itemsList.reduce((sum, item) => 
    sum + (item.price * item.quantity), 0
  );

  // Purchased count
  const purchasedCount = itemsList.filter(i => i.completed).length;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🛒 Shopping List</Text>

      {/* Inputs */}
      <TextInput
        style={styles.input}
        placeholder="Item Name"
        value={ItemsName}
        onChangeText={setItemsName}
      />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Quantity"
          value={quantity.toString()}
          onChangeText={(text) => setQuantity(Number(text))}
          keyboardType="numeric"
        />
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Price PKR"
          value={price.toString()}
          onChangeText={(text) => setPrice(Number(text))}
          keyboardType="numeric"
        />
      </View>
      <TextInput
        style={styles.input}
        placeholder="Category"
        value={category}
        onChangeText={setCategory}
      />
      <TouchableOpacity style={styles.additembtn} onPress={addItem}>
        <Text style={styles.additembtnText}>➕ Add Item</Text>
      </TouchableOpacity>

      {/* Total + Clear */}
      <View style={styles.summaryRow}>
        <Text style={styles.totalText}>🧾 Total: PKR {totalCost}</Text>
        {purchasedCount > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={clearPurchased}>
            <Text style={styles.clearBtnText}>🗑️ Clear Purchased</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      <FlatList
        data={itemsList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.card, item.completed && styles.cardCompleted]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <TouchableOpacity onPress={() => toggleItem(item.id)}>
                <Text style={{ fontSize: 24 }}>
                  {item.completed ? "☑️" : "⬜"}
                </Text>
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  textDecorationLine: item.completed ? "line-through" : "none",
                  color: item.completed ? "#999" : "#333",
                }}>
                  {item.name}
                </Text>
                <Text style={{ color: "#666", marginTop: 3 }}>
                  📦 {item.category} | 🔢 Qty: {item.quantity}
                </Text>
                <Text style={{ color: "#1A56A0", fontWeight: "bold", marginTop: 3 }}>
                  💰 PKR {item.price * item.quantity}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteItem(item.id)}
            >
              <Text style={styles.btnText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    padding: 20,
    paddingTop: 50,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1A56A0",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  additembtn: {
    backgroundColor: "#1A56A0",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  additembtnText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A56A0',
  },
  clearBtn: {
    backgroundColor: '#FF4D4D',
    padding: 8,
    borderRadius: 8,
  },
  clearBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 13,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#1A56A0",
    borderColor: "#e2e2e2",
    borderWidth: 1,
  },
  cardCompleted: {
    borderLeftColor: '#4CAF50',
    backgroundColor: '#F9FFF9',
  },
  deleteButton: {
    marginTop: 10,
    backgroundColor: "#FF4D4D",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  btnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
})