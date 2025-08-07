export interface Document {
  id: string;
  recordId: string;
  recordType: 'vehicle' | 'occurrence';
  filename: string;
  fileType: string;
  fileSize: number;
  uploadDate: Date;
  url: string;
}
