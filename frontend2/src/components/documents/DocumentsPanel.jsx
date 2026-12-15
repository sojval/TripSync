import { useEffect, useState } from 'react'
import * as documentApi from '../../api/documents'
import { getErrorMessage } from '../../api/client'
import { formatDateTime, formatFileSize } from '../../utils/format'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import Spinner from '../ui/Spinner'

const MAX_PDF_BYTES = 10 * 1024 * 1024

export default function DocumentsPanel({ tripId, canEdit }) {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await documentApi.listDocuments(tripId)
      setDocs(data || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load documents'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [tripId])

  const clearMessages = () => {
    setError('')
    setSuccess('')
  }

  const onFileChange = (event) => {
    clearMessages()
    const file = event.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setSelectedFile(null)
      setError('Only PDF files are allowed')
      event.target.value = ''
      return
    }
    if (file.size > MAX_PDF_BYTES) {
      setSelectedFile(null)
      setError('File exceeds the maximum size of 10 MB')
      event.target.value = ''
      return
    }
    setSelectedFile(file)
  }

  const onUpload = async () => {
    if (!selectedFile) {
      setError('Choose a PDF file to upload')
      return
    }
    setUploading(true)
    clearMessages()
    try {
      await documentApi.uploadDocument(tripId, selectedFile)
      setSelectedFile(null)
      setSuccess('Document uploaded successfully')
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Upload failed'))
    } finally {
      setUploading(false)
      const input = document.getElementById(`trip-doc-input-${tripId}`)
      if (input) input.value = ''
    }
  }

  const onPreview = async (doc) => {
    setBusyId(doc.id)
    clearMessages()
    try {
      await documentApi.previewDocument(tripId, doc.id)
    } catch (err) {
      setError(getErrorMessage(err, 'Preview failed'))
    } finally {
      setBusyId(null)
    }
  }

  const onDownload = async (doc) => {
    setBusyId(doc.id)
    clearMessages()
    try {
      await documentApi.downloadDocument(tripId, doc.id, doc.originalFileName)
      setSuccess('Download started')
    } catch (err) {
      setError(getErrorMessage(err, 'Download failed'))
    } finally {
      setBusyId(null)
    }
  }

  const onDelete = async (doc) => {
    if (!window.confirm(`Delete “${doc.originalFileName}”? This cannot be undone.`)) {
      return
    }
    setBusyId(doc.id)
    clearMessages()
    try {
      await documentApi.deleteDocument(tripId, doc.id)
      setSuccess('Document deleted')
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Delete failed'))
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <Spinner label="Loading documents…" />

  return (
    <div className="space-y-4">
      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      {canEdit && (
        <div className="myview-card space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex cursor-pointer items-center gap-3">
              <span className="rounded-full bg-[#111] px-4 py-2.5 text-sm font-semibold text-white">
                Choose PDF
              </span>
              <input
                id={`trip-doc-input-${tripId}`}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                disabled={uploading}
                onChange={onFileChange}
              />
              <span className="text-sm text-muted">PDF only · max 10 MB</span>
            </label>
            <Button
              variant="secondary"
              disabled={uploading || !selectedFile}
              onClick={onUpload}
            >
              {uploading ? 'Uploading…' : 'Upload'}
            </Button>
          </div>
          {selectedFile && (
            <p className="text-sm text-ink">
              Selected: <span className="font-medium">{selectedFile.name}</span>
              {' · '}
              {formatFileSize(selectedFile.size)}
            </p>
          )}
        </div>
      )}

      {docs.length === 0 ? (
        <EmptyState
          title="No documents yet"
          description="Upload trip PDFs such as tickets, reservations, or itineraries for the group."
        />
      ) : (
        <div className="space-y-3">
          {docs.map((doc) => {
            const rowBusy = busyId === doc.id
            return (
              <div
                key={doc.id}
                className="myview-list-row flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-ink">{doc.originalFileName}</p>
                  <p className="mt-1 text-sm text-muted">
                    {formatFileSize(doc.fileSize)} · {formatDateTime(doc.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => onPreview(doc)}
                  >
                    Preview
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => onDownload(doc)}
                  >
                    Download
                  </Button>
                  {canEdit && (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={rowBusy}
                      onClick={() => onDelete(doc)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
