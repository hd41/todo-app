import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, FlatList, 
  StyleSheet, Modal, KeyboardAvoidingView, Platform 
} from 'react-native';
import * as SecureStore from 'expo-secure-store'; // Swapped MMKV for SecureStore
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Reanimated, { useAnimatedStyle } from 'react-native-reanimated';
import { Trash2, Plus, Check, X } from 'lucide-react-native';

interface Todo {
  id: string;
  text: string;
  createdAt: string;
}

const defaultTodos: Todo[] = [{
  id: 1,
  text: "Hello",
  createdAt: "2026-03-08T11:26:18.174Z"
},{
  id: 2,
  text: "Mr. Bean",
  createdAt: "2026-03-08T11:26:18.174Z"
},{
  id: 3,
  text: "How",
  createdAt: "2026-03-08T11:26:18.174Z"
},{
  id: 4,
  text: "are",
  createdAt: "2026-03-08T11:26:18.174Z"
}, {
  id: 5,
  text: "You",
  createdAt: "2026-03-08T11:26:18.174Z"
},
{
  id: 6,
  text: "What",
  createdAt: "2026-03-08T11:26:18.174Z"
}, {
  id: 7,
  text: "else",
  createdAt: "2026-03-08T11:26:18.174Z"
}] as unknown as Todo[];

// Fixed: Default Export added
export default function HomeScreen() {
  const [task, setTask] = useState('');
  const [todos, setTodos] = useState<Todo[]>([]);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editText, setEditText] = useState('');

  // Load Data on Start
  useEffect(() => {
    async function loadData() {
      try {
        const saved = await SecureStore.getItemAsync('todos_data');
        if (saved) setTodos(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load todos", e);
      }
    }
    loadData();
  }, []);

  // Save Data helper
  const saveTodos = async (newTodos: Todo[]) => {
    setTodos(newTodos);
    try {
      await SecureStore.setItemAsync('todos_data', JSON.stringify(newTodos));
    } catch (e) {
      console.error("Failed to save todos", e);
    }
  };

  const addTodo = () => {
    if (!task.trim()) return;
    const newTodo = { id: Date.now().toString(), text: task, createdAt: new Date().toISOString() };
    saveTodos([newTodo, ...todos]);
    setTask('');
  };

  const updateTodo = () => {
    if (!editingTodo || !editText.trim()) return;
    const updated = todos.map(t => t.id === editingTodo.id ? { ...t, text: editText } : t);
    saveTodos(updated);
    setEditingTodo(null);
  };

  const deleteTodo = (id: string) => {
    saveTodos(todos.filter(t => t.id !== id));
  };

  const renderRightActions = (prog: any, drag: any) => {
    const styleAnimation = useAnimatedStyle(() => ({
      transform: [{ translateX: drag.value + 100 }],
    }));
    return (
      <Reanimated.View style={[styles.deleteAction, styleAnimation]}>
        <Trash2 color="white" size={24} />
      </Reanimated.View>
    );
  };

  console.log(todos);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.title}>To Do list</Text>
        </View>
        <View style={styles.inputContainer}>
          <TextInput 
            style={styles.input} 
            placeholder="Add a new task..." 
            value={task}
            onChangeText={setTask}
          />
          <TouchableOpacity style={styles.addButton} onPress={addTodo}>
            <Plus color="white" size={24} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={[...todos].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ReanimatedSwipeable
              renderRightActions={renderRightActions}
              onSwipeableOpen={() => deleteTodo(item.id)}
            >
              <TouchableOpacity 
                style={styles.todoItem} 
                onPress={() => { setEditingTodo(item); setEditText(item.text); }}
                activeOpacity={0.7}
              >
                <View>
                  <Text style={styles.todoText}>{item.text}</Text>
                  <Text style={styles.dateText}>
                    {new Date(item.createdAt).toLocaleDateString()} at {new Date(item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </Text>
                </View>
              </TouchableOpacity>
            </ReanimatedSwipeable>
          )}
        />

        <Modal visible={!!editingTodo} animationType="fade" transparent>
          <View style={styles.modalOverlay}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContent}>
              <Text style={styles.modalTitle}>Update Task</Text>
              <TextInput 
                style={styles.editInput} 
                value={editText} 
                onChangeText={setEditText}
                autoFocus
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditingTodo(null)}>
                  <Text style={{ color: '#8E8E93' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={updateTodo}>
                  <Text style={{ color: 'white', fontWeight: 'bold' }}>Save Changes</Text>
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 14, backgroundColor: '#F2F2F7', paddingTop: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold' },
  inputContainer: { flexDirection: 'row', marginBottom: 20 },
  input: { flex: 1, backgroundColor: 'white', padding: 15, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  addButton: { backgroundColor: '#007AFF', marginLeft: 10, padding: 15, borderRadius: 12, justifyContent: 'center' },
  todoItem: { backgroundColor: 'white', padding: 18, borderBottomWidth: 0.5, borderColor: '#EEE' },
  todoText: { fontSize: 17, fontWeight: '500' },
  dateText: { fontSize: 12, color: '#8E8E93', marginTop: 4 },
  deleteAction: { backgroundColor: '#FF3B30', width: 100, justifyContent: 'center', alignItems: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: 'white', borderRadius: 20, padding: 25 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  editInput: { backgroundColor: '#F2F2F7', padding: 15, borderRadius: 10, fontSize: 16, marginBottom: 20 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-around' },
  cancelBtn: { padding: 12 },
  saveBtn: { backgroundColor: '#007AFF', padding: 12, borderRadius: 10, paddingHorizontal: 25 },
});