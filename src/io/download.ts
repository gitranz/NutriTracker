interface SaveFilePickerOptions {
  suggestedName?: string
  types?: Array<{
    description?: string
    accept: Record<string, string[]>
  }>
}

interface FileSystemWritableFileStream {
  write: (data: Blob) => Promise<void>
  close: () => Promise<void>
}

interface FileSystemFileHandle {
  createWritable: () => Promise<FileSystemWritableFileStream>
}

export const triggerFileDownload = async (
  blob: Blob,
  filename: string,
): Promise<void> => {
  const fallbackDownload = () => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const anyWindow = window as unknown as Window &
    Partial<{
      showSaveFilePicker: (options: SaveFilePickerOptions) => Promise<FileSystemFileHandle>
    }>

  if (typeof anyWindow.showSaveFilePicker !== 'function') {
    fallbackDownload()
    return
  }

  try {
    const handle = await anyWindow.showSaveFilePicker({
      suggestedName: filename,
      types: [
        {
          description: filename.endsWith('.csv') ? 'CSV File' : 'JSON File',
          accept: {
            'text/csv': ['.csv'],
            'application/json': ['.json'],
          },
        },
      ],
    })
    const writable = await handle.createWritable()
    await writable.write(blob)
    await writable.close()
  } catch (error) {
    console.warn('File System Access API unavailable, using fallback', error)
    fallbackDownload()
  }
}
