export class ReceiptStorageManager {
  private static MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB limit
  private static MAX_THUMBNAIL_SIZE = 100 * 1024; // 100KB for thumbnails

  /**
   * Convert file to base64 string
   */
  static async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Compress image to reduce storage size
   */
  static async compressImage(base64Image: string, maxWidth: number = 800, quality: number = 0.7): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        // Calculate new dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = base64Image;
    });
  }

  /**
   * Generate thumbnail from image
   */
  static async generateThumbnail(base64Image: string, size: number = 150): Promise<string> {
    return this.compressImage(base64Image, size, 0.8);
  }

  /**
   * Validate image file
   */
  static validateImageFile(file: File): { valid: boolean; error?: string } {
    // Check file type
    if (!file.type.startsWith('image/')) {
      return { valid: false, error: 'File must be an image' };
    }

    // Check file size
    if (file.size > this.MAX_IMAGE_SIZE) {
      return { valid: false, error: `Image size must be less than ${this.MAX_IMAGE_SIZE / 1024 / 1024}MB` };
    }

    return { valid: true };
  }

  /**
   * Process receipt image for storage
   */
  static async processReceiptImage(file: File): Promise<{
    fullImage: string;
    thumbnail: string;
    originalSize: number;
    compressedSize: number;
  }> {
    const validation = this.validateImageFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const base64Image = await this.fileToBase64(file);
    const compressedImage = await this.compressImage(base64Image);
    const thumbnail = await this.generateThumbnail(compressedImage);

    // Calculate sizes (approximate)
    const originalSize = file.size;
    const compressedSize = Math.round((compressedImage.length * 3) / 4); // Base64 to bytes approximation

    return {
      fullImage: compressedImage,
      thumbnail,
      originalSize,
      compressedSize,
    };
  }

  /**
   * Delete receipt image from expense
   */
  static clearReceiptImage(expense: any): any {
    return {
      ...expense,
      receiptImage: undefined,
    };
  }

  /**
   * Check if expense has receipt
   */
  static hasReceipt(expense: any): boolean {
    return !!expense.receiptImage;
  }

  /**
   * Get storage usage for receipts
   */
  static calculateStorageUsage(expenses: any[]): {
    totalSize: number;
    count: number;
    averageSize: number;
  } {
    let totalSize = 0;
    let count = 0;

    expenses.forEach(expense => {
      if (expense.receiptImage) {
        totalSize += expense.receiptImage.length;
        count++;
      }
    });

    return {
      totalSize,
      count,
      averageSize: count > 0 ? totalSize / count : 0,
    };
  }

  /**
   * Format storage size for display
   */
  static formatStorageSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /**
   * Check if localStorage has enough space
   */
  static checkStorageSpace(estimatedSize: number): boolean {
    try {
      // Try to store a test string
      const testKey = 'storage-test';
      const testData = 'x'.repeat(estimatedSize);
      localStorage.setItem(testKey, testData);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Get localStorage usage
   */
  static getLocalStorageUsage(): { used: number; total: number; percentage: number } {
    let used = 0;
    
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length + key.length;
      }
    }

    // Most browsers have ~5MB limit
    const total = 5 * 1024 * 1024;
    
    return {
      used,
      total,
      percentage: (used / total) * 100,
    };
  }
}
