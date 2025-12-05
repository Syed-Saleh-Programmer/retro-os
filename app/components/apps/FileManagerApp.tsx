'use client';

import { useState, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface FileItem {
  id: string;
  name: string;
  type: 'txt' | 'html' | 'md' | 'js' | 'css';
  content: string;
  createdAt: number;
}

export default function FileManagerApp() {
  const [files, setFiles] = useLocalStorage<FileItem[]>('rhos-files', []);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileType, setNewFileType] = useState<FileItem['type']>('txt');

  const handleCreateFile = useCallback(() => {
    if (!newFileName.trim()) return;

    const newFile: FileItem = {
      id: `file-${Date.now()}`,
      name: newFileName.trim(),
      type: newFileType,
      content: '',
      createdAt: Date.now(),
    };

    setFiles([...files, newFile]);
    setNewFileName('');
    setShowCreateDialog(false);
  }, [newFileName, newFileType, files, setFiles]);

  const handleDeleteFile = useCallback((fileId: string) => {
    setFiles(files.filter(f => f.id !== fileId));
    if (selectedFile === fileId) setSelectedFile(null);
    if (editingFile === fileId) setEditingFile(null);
  }, [files, setFiles, selectedFile, editingFile]);

  const handleEditFile = useCallback((file: FileItem) => {
    setEditingFile(file.id);
    setEditContent(file.content);
    setSelectedFile(file.id);
  }, []);

  const handleSaveFile = useCallback(() => {
    if (!editingFile) return;
    setFiles(files.map(f => 
      f.id === editingFile ? { ...f, content: editContent } : f
    ));
    setEditingFile(null);
  }, [editingFile, editContent, files, setFiles]);

  const getFileIcon = (type: FileItem['type']) => {
    switch (type) {
      case 'txt': return '📄';
      case 'html': return '🌐';
      case 'md': return '📝';
      case 'js': return '⚙️';
      case 'css': return '🎨';
      default: return '📄';
    }
  };

  return (
    <div className="flex h-full bg-white">
      {/* File List Sidebar */}
      <div className="w-64 border-r border-gray-200 p-4 overflow-y-auto bg-gray-50">
        <button
          onClick={() => setShowCreateDialog(true)}
          className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors mb-4"
        >
          + New File
        </button>

        <div className="space-y-1">
          {files.map((file) => (
            <div
              key={file.id}
              onClick={() => setSelectedFile(file.id)}
              className={`p-3 rounded-lg transition-colors ${
                selectedFile === file.id 
                  ? 'bg-blue-100 text-blue-900' 
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{getFileIcon(file.type)}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {file.name}.{file.type}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Create File Dialog */}
        {showCreateDialog && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10">
            <div className="bg-white rounded-xl p-6 w-96 shadow-2xl">
              <div className="text-lg font-semibold text-gray-900 mb-4">
                Create New File
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    File Name
                  </label>
                  <input
                    type="text"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="filename"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-2">
                    File Type
                  </label>
                  <select
                    value={newFileType}
                    onChange={(e) => setNewFileType(e.target.value as FileItem['type'])}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="txt">Text (.txt)</option>
                    <option value="html">HTML (.html)</option>
                    <option value="md">Markdown (.md)</option>
                    <option value="js">JavaScript (.js)</option>
                    <option value="css">CSS (.css)</option>
                  </select>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleCreateFile}
                    className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    Create
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateDialog(false);
                      setNewFileName('');
                    }}
                    className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* File Details/Editor */}
        {selectedFile && !editingFile && (
          <div className="flex-1 p-6">
            {(() => {
              const file = files.find(f => f.id === selectedFile);
              if (!file) return null;

              return (
                <div className="h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{getFileIcon(file.type)}</span>
                      <div>
                        <div className="text-lg font-semibold text-gray-900">
                          {file.name}.{file.type}
                        </div>
                        <div className="text-xs text-gray-500">
                          Created: {new Date(file.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditFile(file)}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteFile(file.id)}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 border border-gray-200 rounded-lg p-4 overflow-auto bg-gray-50">
                    <pre className="text-sm text-gray-900 whitespace-pre-wrap font-mono">
                      {file.content || '[Empty file]'}
                    </pre>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* File Editor */}
        {editingFile && (
          <div className="flex-1 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="text-lg font-semibold text-gray-900">
                Editing: {files.find(f => f.id === editingFile)?.name}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveFile}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingFile(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>

            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="flex-1 bg-white text-gray-900 border border-gray-300 rounded-lg text-sm p-4 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
              spellCheck={false}
            />
          </div>
        )}

        {/* Empty State */}
        {!selectedFile && !showCreateDialog && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl mb-4">📁</div>
              <div className="text-sm text-gray-500">
                Select a file or create a new one
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
