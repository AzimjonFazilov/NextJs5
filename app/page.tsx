'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import React, { useState } from 'react'

interface Todo {
  id: string
  name: string
  completed: boolean
}

const API_URL = "https://69945531fade7a9ec0f50f2f.mockapi.io/Project"

export default function Page() {
  const queryClient = useQueryClient()
  const [newTodoName, setNewTodoName] = useState('')
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [editName, setEditName] = useState('')

  // GET Logic
  const { data: todos, isLoading, isError, isFetching } = useQuery<Todo[]>({
    queryKey: ['todos'],
    queryFn: async () => {
      const { data } = await axios.get(API_URL)
      return data
    }
  })

  // POST Logic (Add Todo)
  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      const { data } = await axios.post(API_URL, {
        name: name,
        completed: false
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      setNewTodoName('')
    }
  })

  // PUT Logic (Toggle Completion)
  const toggleMutation = useMutation({
    mutationFn: async (todo: Todo) => {
      const { data } = await axios.put(`${API_URL}/${todo.id}`, {
        ...todo,
        completed: !todo.completed
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    }
  })

  // PUT Logic (Edit Name)
  const editMutation = useMutation({
    mutationFn: async ({ id, name }: { id: string, name: string }) => {
      const { data } = await axios.put(`${API_URL}/${id}`, {
        name: name
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
      setEditingTodo(null)
    }
  })

  // DELETE Logic
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await axios.delete(`${API_URL}/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    }
  })

  const startEditing = (todo: Todo) => {
    setEditingTodo(todo)
    setEditName(todo.name)
  }

  if (isLoading) return <div className="flex items-center justify-center min-h-screen text-xl font-medium">Loading tasks...</div>
  if (isError) return <div className="text-red-500 text-center mt-20 font-bold">Error connecting to API!</div>

  return (
    <div className="max-w-3xl mx-auto mt-12 p-8 bg-white dark:bg-zinc-950 rounded-3xl shadow-2xl border border-zinc-100 dark:border-zinc-800">
      <header className="mb-10">
        <h1 className="text-4xl font-black text-zinc-900 dark:text-white mb-2">Task Master</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Full CRUD with Edit functionality</p>
      </header>

      {/* ADD TODO */}
      <div className="flex gap-3 mb-10">
        <input
          type="text"
          value={newTodoName}
          onChange={(e) => setNewTodoName(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 px-5 py-4 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={() => newTodoName.trim() && addMutation.mutate(newTodoName)}
          disabled={addMutation.isPending}
          className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all disabled:opacity-50"
        >
          {addMutation.isPending ? '...' : 'Add'}
        </button>
      </div>

      {/* TODO LIST */}
      <div className="space-y-4">
        {todos?.map((todo) => (
          <div
            key={todo.id}
            className="group flex items-center justify-between p-6 bg-zinc-50/50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-900 hover:shadow-lg transition-all"
          >
            <div className="flex items-center gap-4 flex-1">
              <button
                onClick={() => toggleMutation.mutate(todo)}
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${todo.completed ? 'bg-green-500 border-green-500' : 'border-zinc-300'}`}
              >
                {todo.completed && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4"><path d="M5 13l4 4L19 7" /></svg>}
              </button>

              {editingTodo?.id === todo.id ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={() => editMutation.mutate({ id: todo.id, name: editName })}
                  onKeyDown={(e) => e.key === 'Enter' && editMutation.mutate({ id: todo.id, name: editName })}
                  autoFocus
                  className="flex-1 bg-white dark:bg-zinc-800 px-3 py-1 rounded-lg border border-indigo-500 outline-none"
                />
              ) : (
                <span className={`text-xl ${todo.completed ? 'line-through text-zinc-400' : 'text-zinc-800 dark:text-zinc-200 font-bold'}`}>
                  {todo.name}
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => startEditing(todo)}
                className="p-2 text-zinc-400 hover:text-indigo-600 transition-colors"
                aria-label="Edit"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button
                onClick={() => deleteMutation.mutate(todo.id)}
                className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                aria-label="Delete"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
