import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';

function normalizeUploadedText(text) {
  return text.replace(/\u0000/g, '').replace(/\r\n/g, '\n').trim();
}

export async function parseUploadedBuffer(originalName, mimeType, buffer) {
  const normalizedBuffer = Buffer.from(buffer);
  const normalizedMimeType = mimeType || 'application/octet-stream';
  const lowerName = (originalName || '').toLowerCase();

  if (
    normalizedMimeType.startsWith('text/') ||
    ['.txt', '.md', '.markdown', '.rules', '.rtf'].some((ext) => lowerName.endsWith(ext))
  ) {
    return normalizeUploadedText(normalizedBuffer.toString('utf8'));
  }

  if (normalizedMimeType === 'application/json' || lowerName.endsWith('.json')) {
    const parsed = JSON.parse(normalizedBuffer.toString('utf8'));
    return normalizeUploadedText(
      typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2)
    );
  }

  if (normalizedMimeType === 'application/pdf' || lowerName.endsWith('.pdf')) {
    const parsed = await pdfParse(normalizedBuffer);
    return normalizeUploadedText(parsed.text || '');
  }

  if (
    normalizedMimeType ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lowerName.endsWith('.docx')
  ) {
    const parsed = await mammoth.extractRawText({ buffer: normalizedBuffer });
    return normalizeUploadedText(parsed.value || '');
  }

  throw Object.assign(new Error('Unsupported rulebook format'), {
    statusCode: 415,
  });
}
