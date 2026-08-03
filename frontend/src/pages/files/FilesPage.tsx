import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, Download, FileText, FileImage, FileAudio, FileVideo, File } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import { Skeleton } from '../../components/ui/LoadingSkeleton';
import Toast from '../../components/ui/Toast';
import api from '../../services/api';

interface FileItem {
  id: string; url: string; filename: string;
  mimeType: string; sizeBytes: number; createdAt: string;
  uploadedBy: { displayName: string; };
}

function formatSize(bytes: number) {
  if (bytes < 1024)      return `${bytes} B`;
  if (bytes < 1048576)   return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function FileIcon({ mime }: { mime: string }) {
  const cls = "flex-shrink-0";
  const col = 'var(--silver)';
  if (mime.startsWith('image/'))       return <FileImage  size={20} style={{ color: col }} className={cls} />;
  if (mime.startsWith('audio/'))       return <FileAudio  size={20} style={{ color: col }} className={cls} />;
  if (mime.startsWith('video/'))       return <FileVideo  size={20} style={{ color: col }} className={cls} />;
  if (mime === 'application/pdf')      return <FileText   size={20} style={{ color: col }} className={cls} />;
  return                                      <File       size={20} style={{ color: col }} className={cls} />;
}

export default function FilesPage() {
  const [files,   setFiles]   = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/media?type=DOCUMENT').then(({ data }) => setFiles(data.data || [])).finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="Files" noPadding>
      <div className="px-4 pb-32 pt-3">
        {loading ? (
          <div className="space-y-2">
            {[1,2,3,4].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <FolderOpen size={40} className="mb-4 opacity-20" style={{ color: 'var(--silver)' }} />
            <p className="font-medium" style={{ color: 'var(--text-muted)' }}>No files yet</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-disabled)' }}>Share documents in chat</p>
          </div>
        ) : (
          <div className="space-y-2">
            {files.map((file, i) => (
              <motion.a
                key={file.id}
                href={file.url}
                target="_blank"
                rel="noreferrer"
                download={file.filename}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ x: 3 }}
                className="flex items-center gap-3.5 px-4 py-3.5 rounded-xl"
                style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--glass-heavy)', border: '1px solid var(--border)' }}
                >
                  <FileIcon mime={file.mimeType} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {file.filename}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {formatSize(file.sizeBytes)} · {file.uploadedBy.displayName}
                  </p>
                </div>
                <Download size={16} style={{ color: 'var(--text-disabled)', flexShrink: 0 }} />
              </motion.a>
            ))}
          </div>
        )}
      </div>
      <Toast />
    </AppLayout>
  );
}
