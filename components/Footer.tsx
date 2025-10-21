export default function Footer() {
  return (
    <footer className="bg-white border-t border-neutral-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-neutral-600">
          <div>
            © 2025 Meshify
          </div>
          <div className="text-center sm:text-right">
            <p>
              写真提供:{' '}
              <a
                href="https://unsplash.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-neutral-900 transition-colors"
              >
                Unsplash
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

