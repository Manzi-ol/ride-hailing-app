import "./globals.css";

export const metadata = {
  title: 'Ride Hailing',
  description: 'A ride-hailing demo: estimate a fare with distance, base rate and time-of-day surge, match the nearest available driver, then follow the ride from requested to completed.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
