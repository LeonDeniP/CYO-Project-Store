import { Op } from 'sequelize';
import { Product, ProductImage, ProductVariant, Category } from '../index.js';
import fs from 'fs';
import path from 'path';

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        { model: ProductImage, as: 'images', attributes: ['imageUrl', 'isPrimary'] },
        { model: Category, as: 'category', attributes: ['name'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.status(200).json({ status: 'success', results: products.length, data: products });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: ProductImage, as: 'images' },
        { model: ProductVariant, as: 'variants' }
      ]
    });

    if (!product) {
      return res.status(404).json({ status: 'fail', message: 'Product not found.' });
    }

    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({
      where: { slug: req.params.slug }, 
      include: [
        { 
          model: ProductImage, 
          as: 'images',
          attributes: ['id', 'imageUrl', 'isPrimary'] 
        },
        { 
          model: ProductVariant, 
          as: 'variants',
          attributes: ['id', 'size', 'stock'] 
        },
        { 
          model: Category, 
          as: 'category', 
          attributes: ['id', 'name', 'slug'] 
        }
      ]
    });

    if (!product) {
      return res.status(404).json({ status: 'fail', message: 'Product not found.' });
    }

    res.status(200).json({ status: 'success', data: product });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { name, slug, description, price, categoryId, status, variants } = req.body;

    const newProduct = await Product.create({ 
      name, slug, description, price, categoryId, status 
    });

    if (req.files && req.files.length > 0) {
      const imageRecords = req.files.map((file, index) => ({
        productId: newProduct.id,
        imageUrl: `/uploads/${file.filename}`,
        isPrimary: index === 0
      }));
      await ProductImage.bulkCreate(imageRecords);
    }

    if (variants) {
      const parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;
      
      const variantRecords = parsedVariants.map(v => ({
        productId: newProduct.id,
        size: v.size,
        stock: Number(v.stock)
      }));
      
      await ProductVariant.bulkCreate(variantRecords);
    }

    res.status(201).json({ status: 'success', data: newProduct });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, price, categoryId, status, keepImages, variants } = req.body;

    const [updated] = await Product.update({ name, slug, description, price, categoryId, status }, { where: { id } });

    if (!updated) return res.status(404).json({ status: 'fail', message: 'Product not found.' });
    
    if (keepImages) {
      const remainingImages = JSON.parse(keepImages);
      const remainingIds = remainingImages.map(img => img.id);

      const imagesToDelete = await ProductImage.findAll({
        where: { product_id: id, id: { [Op.notIn]: remainingIds } }
      });

      imagesToDelete.forEach(img => {
        const filePath = path.join(process.cwd(), img.imageUrl);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });

      await ProductImage.destroy({ where: { product_id: id, id: { [Op.notIn]: remainingIds } } });
    }

    if (req.files && req.files.length > 0) {
      const hasPrimary = await ProductImage.findOne({ where: { product_id: id, is_primary: true } });

      const imageRecords = req.files.map((file, index) => ({
        productId: id,
        imageUrl: `/uploads/${file.filename}`,
        isPrimary: !hasPrimary && index === 0
      }));
      await ProductImage.bulkCreate(imageRecords);
    }

    if (variants) {
      const parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;

      await ProductVariant.destroy({ where: { product_id: id } });

      const variantRecords = parsedVariants.map(v => ({
        productId: id,
        size: v.size,
        stock: Number(v.stock)
      }));
      
      await ProductVariant.bulkCreate(variantRecords);
    }

    const updatedProduct = await Product.findByPk(id);
    res.status(200).json({ status: 'success', message: 'Product successfully updated.', data: updatedProduct });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const productImages = await ProductImage.findAll({ where: { product_id: id } });

    productImages.forEach(img => {
      const filePath = path.join(process.cwd(), img.imageUrl);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    const deleted = await Product.destroy({ where: { id } });

    if (!deleted) {
      return res.status(404).json({ status: 'fail', message: 'Product not found.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Product and all associated physical image files have been successfully deleted.'
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']]
    });
    res.status(200).json({ status: 'success', data: categories });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, slug } = req.body;
    
    const categoryExists = await Category.findOne({ where: { slug } });
    if (categoryExists) {
      return res.status(400).json({ status: 'fail', message: 'Category or slug is already registered.' });
    }

    const newCategory = await Category.create({ name, slug });
    res.status(201).json({ status: 'success', data: newCategory });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Category.destroy({ where: { id } });

    if (!deleted) {
      return res.status(404).json({ status: 'fail', message: 'Category not found.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Category and all associated products have been successfully deleted.'
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};