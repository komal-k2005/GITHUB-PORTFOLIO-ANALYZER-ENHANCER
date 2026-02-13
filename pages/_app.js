import "@/styles/globals.css";

export default function App({ Component, pageProps }) {
  return (
    <div className="min-h-screen hero-glow">
      <Component {...pageProps} />
    </div>
  );
}

