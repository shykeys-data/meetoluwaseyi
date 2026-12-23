import type { Request } from 'express';
import { BlockList, isIP } from 'node:net';
import { ipKeyGenerator } from 'express-rate-limit';

/**
 * Cloudflare's published edge ranges (cloudflare.com/ips). When a request reaches us from one of these,
 * the real visitor is in the CF-Connecting-IP header. From anywhere else that header is ignored, so a
 * visitor who bypasses Cloudflare cannot pick their own address.
 */
const CLOUDFLARE_V4 = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
];
const CLOUDFLARE_V6 = [
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
];

const cloudflare = new BlockList();
const add = (cidr: string, type: 'ipv4' | 'ipv6') => {
  const [net = '', bits = ''] = cidr.split('/');
  cloudflare.addSubnet(net, Number(bits), type);
};
for (const c of CLOUDFLARE_V4) add(c, 'ipv4');
for (const c of CLOUDFLARE_V6) add(c, 'ipv6');

function isCloudflare(ip: string): boolean {
  const plain = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
  const v = isIP(plain);
  return v !== 0 && cloudflare.check(plain, v === 4 ? 'ipv4' : 'ipv6');
}

/** The visitor's address: CF-Connecting-IP when the request came through Cloudflare, otherwise req.ip. */
export function clientIp(req: Request): string {
  const peer = req.ip ?? '0.0.0.0';
  const forwarded = (req.get('cf-connecting-ip') ?? '').trim();
  if (forwarded && isIP(forwarded) !== 0 && isCloudflare(peer)) return forwarded;
  return peer;
}

/** Rate-limit key for the visitor (IPv6 grouped by /56, as express-rate-limit recommends). */
export const rateKey = (req: Request): string => ipKeyGenerator(clientIp(req));
