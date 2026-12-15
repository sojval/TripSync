import MyViewNavbar from './MyViewNavbar'

export default function MyViewShell({
  children,
  selectedView = 'my',
  onViewChange,
}) {
  return (
    <div className="myview-page">
      <div className="myview-container">
        <MyViewNavbar selectedView={selectedView} onViewChange={onViewChange} />
        <main className="myview-main">{children}</main>
      </div>
    </div>
  )
}
