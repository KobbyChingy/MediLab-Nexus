import { useEffect, useRef, useState } from "react";

type DetectedBarcode = { rawValue: string };
type BarcodeDetectorInstance = {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>;
};
type BarcodeDetectorConstructor = new (options?: {
  formats?: string[];
}) => BarcodeDetectorInstance;

export function SpecimenBarcodeScanner(props: {
  open: boolean;
  onDetected: (value: string) => void;
  onClose: () => void;
}) {
  const { open, onDetected, onClose } = props;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onDetectedRef = useRef(onDetected);
  const onCloseRef = useRef(onClose);
  const [error, setError] = useState("");
  onDetectedRef.current = onDetected;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) {
      return;
    }

    let active = true;
    let stream: MediaStream | null = null;
    let intervalId = 0;
    let detecting = false;
    const video = videoRef.current;
    const detectorConstructor = (
      window as Window & {
        BarcodeDetector?: BarcodeDetectorConstructor;
      }
    ).BarcodeDetector;

    async function start() {
      if (!detectorConstructor) {
        setError("Camera barcode scanning is not supported in this browser.");
        return;
      }

      try {
        const detector = new detectorConstructor({
          formats: ["qr_code", "code_128", "data_matrix"],
        });
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (!active || !video) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        video.srcObject = stream;
        await video.play();
        intervalId = window.setInterval(async () => {
          if (!active || detecting || !video.videoWidth) {
            return;
          }
          detecting = true;
          try {
            const [barcode] = await detector.detect(video);
            if (barcode?.rawValue && active) {
              onDetectedRef.current(barcode.rawValue);
              onCloseRef.current();
            }
          } catch (scanError) {
            if (active) {
              setError(
                scanError instanceof Error
                  ? scanError.message
                  : "The camera could not read this barcode.",
              );
            }
          } finally {
            detecting = false;
          }
        }, 250);
      } catch (cameraError) {
        if (active) {
          setError(
            cameraError instanceof Error
              ? cameraError.message
              : "Camera access could not be started.",
          );
        }
      }
    }

    setError("");
    void start();

    return () => {
      active = false;
      window.clearInterval(intervalId);
      stream?.getTracks().forEach((track) => track.stop());
      if (video) {
        video.srcObject = null;
      }
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div className="patient-record-overlay" role="presentation">
      <section
        className="patient-record-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="specimen-scanner-title"
      >
        <div className="section-head">
          <div>
            <h2 id="specimen-scanner-title">Scan specimen barcode</h2>
            <p>Point the camera at the specimen QR code or barcode.</p>
          </div>
          <button type="button" className="ghost-action" onClick={onClose}>
            Close
          </button>
        </div>
        <video ref={videoRef} className="specimen-camera-preview" playsInline />
        {error ? <p className="section-note">{error}</p> : null}
      </section>
    </div>
  );
}
