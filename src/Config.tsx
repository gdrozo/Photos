import TranslucentPanel from './generics/TranslucentPanel'

function Config() {
  return (
    <TranslucentPanel className='fixed top-0 bottom-0 left-0 right-0 z-10 flex justify-center items-center'>
      <div className='bg-black'>config</div>
    </TranslucentPanel>
  )
}

export default Config
