### Cách sử dụng

## Sử dụng không có Form:

```json
import { ProvinceSelect, DistrictSelect, WardSelect } from '@components';

const [provinceId, setProvinceId] = useState<string>();
const [districtId, setDistrictId] = useState<string>();
const [wardId, setWardId] = useState<string>();

<ProvinceSelect
  label="Tỉnh/Thành phố"
  value={provinceId}
  onSelect={(id, province) => {
    setProvinceId(id);
    setDistrictId(undefined); // Reset district
    setWardId(undefined); // Reset ward
  }}
/>

<DistrictSelect
  label="Quận/Huyện"
  provinceId={provinceId}
  value={districtId}
  onSelect={(id, district) => {
    setDistrictId(id);
    setWardId(undefined); // Reset ward
  }}
/>

<WardSelect
  label="Xã/Phường"
  districtId={districtId}
  value={wardId}
  onSelect={(id, ward) => setWardId(id)}
/>

```

## Sử dụng với Form (react-hook-form):

```json
import { FormProvinceSelect, FormDistrictSelect, FormWardSelect } from '@components';

interface FormData {
  provinceId: string;
  districtId: string;
  wardId: string;
}

const { control, formState: { errors } } = useForm<FormData>();

<FormProvinceSelect
  name="provinceId"
  control={control}
  errors={errors}
  label="Tỉnh/Thành phố"
/>

<FormDistrictSelect
  name="districtId"
  control={control}
  errors={errors}
  provinceField="provinceId"
  label="Quận/Huyện"
/>

<FormWardSelect
  name="wardId"
  control={control}
  errors={errors}
  districtField="districtId"
  label="Xã/Phường"
/>

```
