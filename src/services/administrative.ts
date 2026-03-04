import { API_CONFIG } from '@config/api';
import axios from 'axios';

/**
 * Administrative Unit Types
 * Types cho đơn vị hành chính Việt Nam
 */

export interface Province {
  id: string;
  name: string;
  new_id: string;
  new_name: string;
}

export interface District {
  id: string;
  name: string;
  province_id: string;
  province_name?: string;
  new_id?: string;
  new_name?: string;
}

export interface Ward {
  id: string;
  name: string;
  district_id: string;
  district_name?: string;
  province_id?: string;
  province_name?: string;
  new_id?: string;
  new_name?: string;
}

/**
 * Base URL cho GitHub API
 */
const ADMINISTRATIVE_BASE_URL = API_CONFIG.administrativeBaseURL;
//   'https://raw.githubusercontent.com/tanthuan031/vnadministrative/main/api';

/**
 * Administrative Service
 * Service để lấy dữ liệu đơn vị hành chính Việt Nam từ GitHub
 */
class AdministrativeService {
  /**
   * Lấy danh sách tất cả tỉnh/thành phố
   * @returns Promise<Province[]> Danh sách 63 tỉnh/thành
   *
   * @example
   * ```tsx
   * const provinces = await administrativeService.getProvinces();
   * console.log(provinces); // [{id: "11", name: "Thành Phố Hà Nội", ...}, ...]
   * ```
   */
  async getProvinces(): Promise<Province[]> {
    try {
      const response = await axios.get<Province[]>(
        `${ADMINISTRATIVE_BASE_URL}/provinces.json`,
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching provinces:', error);
      throw new Error('Không thể tải danh sách tỉnh/thành');
    }
  }

  /**
   * Lấy danh sách quận/huyện theo tỉnh/thành phố
   * @param provinceId - ID của tỉnh/thành phố (ví dụ: "11" cho Hà Nội)
   * @returns Promise<District[]> Danh sách quận/huyện
   *
   * @example
   * ```tsx
   * const districts = await administrativeService.getDistricts('11'); // Hà Nội
   * console.log(districts); // [{id: "267", name: "Ba Đình", ...}, ...]
   * ```
   */
  async getDistricts(provinceId: string): Promise<District[]> {
    try {
      const response = await axios.get<District[]>(
        `${ADMINISTRATIVE_BASE_URL}/districts/${provinceId}.json`,
      );
      return response.data;
    } catch (error) {
      console.error(
        `Error fetching districts for province ${provinceId}:`,
        error,
      );
      throw new Error(
        `Không thể tải danh sách quận/huyện cho tỉnh/thành phố ${provinceId}`,
      );
    }
  }

  /**
   * Lấy danh sách xã/phường theo quận/huyện
   * @param districtId - ID của quận/huyện (ví dụ: "267" cho Ba Đình)
   * @returns Promise<Ward[]> Danh sách xã/phường
   *
   * @example
   * ```tsx
   * const wards = await administrativeService.getWards('267'); // Ba Đình
   * console.log(wards); // [{id: "1234", name: "Phường Cống Vị", ...}, ...]
   * ```
   */
  async getWards(districtId: string): Promise<Ward[]> {
    try {
      const response = await axios.get<Ward[]>(
        `${ADMINISTRATIVE_BASE_URL}/wards/${districtId}.json`,
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching wards for district ${districtId}:`, error);
      throw new Error(
        `Không thể tải danh sách xã/phường cho quận/huyện ${districtId}`,
      );
    }
  }

  /**
   * Lấy thông tin đầy đủ địa chỉ từ province, district, ward IDs
   * @param provinceId - ID tỉnh/thành
   * @param districtId - ID quận/huyện
   * @param wardId - ID xã/phường
   * @returns Promise với thông tin đầy đủ địa chỉ
   *
   * @example
   * ```tsx
   * const address = await administrativeService.getFullAddress('11', '267', '1234');
   * console.log(address);
   * // {
   * //   province: {id: "11", name: "Thành Phố Hà Nội", ...},
   * //   district: {id: "267", name: "Ba Đình", ...},
   * //   ward: {id: "1234", name: "Phường Cống Vị", ...}
   * // }
   * ```
   */
  async getFullAddress(
    provinceId: string,
    districtId: string,
    wardId: string,
  ): Promise<{
    province: Province;
    district: District;
    ward: Ward;
  }> {
    try {
      const [provinces, districts, wards] = await Promise.all([
        this.getProvinces(),
        this.getDistricts(provinceId),
        this.getWards(districtId),
      ]);

      const province = provinces.find(p => p.id === provinceId);
      const district = districts.find(d => d.id === districtId);
      const ward = wards.find(w => w.id === wardId);

      if (!province || !district || !ward) {
        throw new Error('Không tìm thấy địa chỉ hợp lệ');
      }

      return { province, district, ward };
    } catch (error) {
      console.error('Error fetching full address:', error);
      throw error;
    }
  }

  /**
   * Format địa chỉ thành chuỗi
   * @param province - Tỉnh/thành
   * @param district - Quận/huyện
   * @param ward - Xã/phường
   * @returns Chuỗi địa chỉ đầy đủ
   *
   * @example
   * ```tsx
   * const addressString = administrativeService.formatAddress(
   *   province,
   *   district,
   *   ward
   * );
   * // "Phường Cống Vị, Ba Đình, Thành Phố Hà Nội"
   * ```
   */
  formatAddress(province?: Province, district?: District, ward?: Ward): string {
    const parts: string[] = [];
    if (ward?.name) parts.push(ward.name);
    if (district?.name) parts.push(district.name);
    if (province?.name) parts.push(province.name);
    return parts.join(', ');
  }
}

export const administrativeService = new AdministrativeService();
export default administrativeService;
