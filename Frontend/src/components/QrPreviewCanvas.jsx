import { QRCodeCanvas } from 'qrcode.react';

const QrPreviewCanvas = ({ url, size = 112 }) => (
  <QRCodeCanvas value={url} size={size} marginSize={1} level="M" />
);

export default QrPreviewCanvas;
