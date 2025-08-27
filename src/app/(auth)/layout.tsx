interface LayoutProps {
  children: React.ReactNode;
}
const Layout = ({ children }: LayoutProps) => {
  return <div className="flex justify-center items-center w-full min-h-screen">{children}</div>;
};

export default Layout;
