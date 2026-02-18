import QRCode from "qrcode";

export class QRCodeService {
  /**
   * Generates a QR Code as a Data URL string
   * @param data The data to encode in the QR code
   * @returns Promise resolving to the Data URL string
   */
  async generateQRCode(data: string): Promise<string> {
    try {
      return await QRCode.toDataURL(data, {
        errorCorrectionLevel: "H",
        margin: 1,
        width: 300,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
    } catch (err) {
      console.error("Error generating QR code:", err);
      throw new Error("Failed to generate QR code");
    }
  }

  /**
   * Generates a QR Code for a specific booking
   * @param bookingCode The booking code
   * @returns Promise resolving to the Data URL string
   */
  async generateBookingQRCode(bookingCode: string): Promise<string> {
    const checkInData = JSON.stringify({
      t: "b", // type: booking
      c: bookingCode,
    });
    return this.generateQRCode(checkInData);
  }
}

export const qrCodeService = new QRCodeService();
