import { redirect } from 'next/navigation';

// A sticker identifies a device, but cannot authorize access to its history.
export default function PerangkatPage() {
  redirect('/cek-servis');
}
