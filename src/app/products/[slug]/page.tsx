import Navigation from '@/components/Navigation';
import CartPill from '@/components/CartPill';

const products = [
  {slug:'ducati-red',name:'Ducati Red Racing Jacket',image:'/images/jacket-ducati-red.png',detail:'Red, white and black racing design'},
  {slug:'harley-black',name:'Black Leather Racing Jacket',image:'/images/jacket-harley-black.png',detail:'Black jacket with white stripe detailing'},
  {slug:'ducati-blue-red',name:'Ducati Blue & Red Racing Jacket',image:'/images/jacket-ducati-blue-red.png',detail:'Blue, red and black racing design'},
  {slug:'laveza-classic',name:'Laveza Classic Leather Jacket',image:'/images/laveza-leather-jacket-render.png',detail:'Full-grain black leather motorcycle jacket'},
  {slug:'honda-red-blue',name:'Honda Red & Blue Racing Jacket',image:'/images/jacket-honda-red-blue.png',detail:'Red and blue racing design'},
  {slug:'ducati-aruba',name:'Aruba Ducati Racing Jacket',image:'/images/jacket-ducati-aruba.png',detail:'Red, black and white racing design'},
  {slug:'suzuki-blue',name:'Suzuki Blue Racing Jacket',image:'/images/jacket-suzuki-blue.png',detail:'Blue, white and black racing design'},
];
export function generateStaticParams(){return products.map(({slug})=>({slug}));}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const product=products.find(p=>p.slug===slug);
  if(!product)return <main className="shell py-32"><h1 className="display text-6xl">JACKET NOT FOUND</h1><a href="/#try-the-look">Back to jackets →</a></main>;
  return <><a className="skip" href="#product">Skip to product</a><Navigation/><main id="product" className="shell grid gap-10 pb-24 pt-28 lg:grid-cols-[1.2fr_.8fr] lg:gap-16"><div className="grid grid-cols-2 gap-3">{[product.image,product.image].map((image,i)=><div key={i} className={`flex min-h-[260px] items-center justify-center bg-[#151515] p-4 ${i===0?'col-span-2 aspect-[4/3]':'aspect-square'}`}><img src={image} alt={`${product.detail}, ${i===0?'front':'detail'} view`} className="h-full w-full object-contain"/></div>)}</div><section className="self-start lg:sticky lg:top-28"><p className="eyebrow text-red">Laveza Sports / Jacket</p><h1 className="display mt-5 text-6xl">{product.name}</h1><p className="mt-5 text-white/65">{product.detail}</p><div className="my-8 border-y hairline py-5"><p className="eyebrow">PRODUCT DETAILS</p><p className="mt-3 text-sm text-white/55">Product description, materials, care, delivery and returns details to be added.</p></div><label htmlFor="size" className="eyebrow">Size</label><select id="size" defaultValue="" className="mt-3 min-h-12 w-full border border-white/20 bg-[#151515] px-4 text-sm"><option value="">Size options to be added</option></select><button disabled className="mt-5 min-h-12 w-full cursor-not-allowed bg-white/20 px-5 eyebrow text-white/50" aria-describedby="purchase-note">Add to bag — product details needed</button><p id="purchase-note" className="mt-3 text-xs text-white/45">Price and available sizes will appear once added to the catalog.</p><a className="eyebrow mt-8 inline-block border-b border-red pb-2" href="/#try-the-look">← Back to jackets</a></section></main><CartPill/></>;
}
