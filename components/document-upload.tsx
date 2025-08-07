"use client"

import React, { useState, useCallback } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FileText, Upload, XCircle } from 'lucide-react'
import { Document } from '@/types/document'

interface DocumentUploadProps {
  recordId: string;
  recordType: 'vehicle' | 'occurrence';
  initialDocuments?: Document[];
  onDocumentsChange: (documents: Document[]) => void;
}

export function DocumentUpload({ recordId, recordType, initialDocuments = [], onDocumentsChange }: DocumentUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [currentDocuments, setCurrentDocuments] = useState<Document[]>(initialDocuments);

  React.useEffect(() => {
    console.log("[DocumentUpload] useEffect - initialDocuments mudou:", initialDocuments);
    setCurrentDocuments(initialDocuments);
  }, [initialDocuments]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      console.log("[DocumentUpload] handleFileChange - Novos arquivos selecionados:", newFiles.map(f => f.name));
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleRemoveSelectedFile = (index: number) => {
    console.log("[DocumentUpload] handleRemoveSelectedFile - Removendo arquivo selecionado no índice:", index);
    const newSelectedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newSelectedFiles);
  };

  const handleRemoveExistingDocument = (docId: string) => {
    console.log("[DocumentUpload] handleRemoveExistingDocument - Removendo documento existente com ID:", docId);
    const updatedDocuments = currentDocuments.filter(doc => doc.id !== docId);
    setCurrentDocuments(updatedDocuments);
    onDocumentsChange(updatedDocuments);
  };

  const handleAddDocuments = useCallback(() => {
    console.log("[DocumentUpload] handleAddDocuments - Adicionando documentos selecionados.");
    const newDocs: Document[] = selectedFiles.map(file => ({
      id: crypto.randomUUID(),
      recordId: recordId,
      recordType: recordType,
      filename: file.name,
      fileType: file.type,
      fileSize: file.size,
      uploadDate: new Date(),
      url: `/placeholder.svg?height=100&width=100&query=${encodeURIComponent(file.name)}`,
    }));
    console.log("[DocumentUpload] handleAddDocuments - Novos documentos gerados:", newDocs);
    const updatedDocuments = [...currentDocuments, ...newDocs];
    setCurrentDocuments(updatedDocuments);
    onDocumentsChange(updatedDocuments);
    setSelectedFiles([]);
    console.log("[DocumentUpload] handleAddDocuments - Documentos adicionados e arquivos selecionados limpos.");
  }, [selectedFiles, currentDocuments, recordId, recordType, onDocumentsChange]);

  return (
    <div className="space-y-4 border p-4 rounded-md bg-gray-50 dark:bg-gray-800">
      <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Anexar Documentos</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="document-upload">Selecionar Arquivos</Label>
          <Input
            id="document-upload"
            type="file"
            multiple
            onChange={handleFileChange}
            className="file:text-blue-600 file:bg-blue-50 file:border-blue-200 file:rounded-md file:px-3 file:py-1 file:text-sm file:font-semibold hover:file:bg-blue-100"
          />
        </div>
        <div className="space-y-2">
          <Label>Arquivos Selecionados para Adicionar</Label>
          {selectedFiles.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum arquivo selecionado.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {selectedFiles.map((file, index) => (
                <li key={index} className="flex items-center justify-between bg-white dark:bg-gray-700 p-2 rounded-md shadow-sm">
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-500" /> {file.name}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => handleRemoveSelectedFile(index)} className="h-6 w-6 p-0">
                    <XCircle className="h-4 w-4 text-red-500" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <Button
            type="button"
            onClick={handleAddDocuments}
            disabled={selectedFiles.length === 0}
            className="w-full mt-2 bg-blue-500 hover:bg-blue-600 text-white"
          >
            <Upload className="mr-2 h-4 w-4" /> Adicionar Arquivos
          </Button>
        </div>
      </div>

      <div className="space-y-2 mt-4">
        <Label>Documentos Anexados</Label>
        {currentDocuments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum documento anexado.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {currentDocuments.map((doc) => (
              <li key={doc.id} className="flex items-center justify-between bg-white dark:bg-gray-700 p-2 rounded-md shadow-sm">
                <a href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline">
                  <FileText className="h-4 w-4" /> {doc.filename}
                </a>
                <Button variant="ghost" size="sm" onClick={() => handleRemoveExistingDocument(doc.id)} className="h-6 w-6 p-0">
                  <XCircle className="h-4 w-4 text-red-500" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
