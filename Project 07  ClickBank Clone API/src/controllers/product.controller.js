import { v4 as uuidv4 } from 'uuid';
import { getDriver } from '../config/neo4j.js';
import { QUERIES } from '../models/queries.js';
import { COMMISSION_TYPES } from '../constants/commission-types.js';

export const createProduct = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const product = {
      id: uuidv4(),
      vendorId: req.user.id,
      ...req.body,
      recurring: req.body.recurring || false,
      active: true
    };
    
    const result = await session.run(QUERIES.CREATE_PRODUCT, product);
    res.status(201).json({
      success: true,
      data: result.records[0].get('p').properties
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const getProducts = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const { page = 1, limit = 20, category } = req.query;
    const skip = (page - 1) * limit;
    
    let query = QUERIES.FIND_PRODUCTS;
    const params = { skip: parseInt(skip), limit: parseInt(limit) };
    
    const result = await session.run(query, params);
    
    const products = result.records.map(r => r.get('p').properties);
    
    res.json({
      success: true,
      data: products,
      pagination: { page, limit }
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const getProduct = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const result = await session.run(QUERIES.FIND_PRODUCT_BY_ID, {
      id: req.params.id
    });
    
    if (!result.records.length) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({
      success: true,
      data: result.records[0].get('p').properties
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const getMyProducts = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const result = await session.run(QUERIES.FIND_PRODUCTS_BY_VENDOR, {
      vendorId: req.user.id
    });
    
    const products = result.records.map(r => r.get('p').properties);
    
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};

export const updateProduct = async (req, res, next) => {
  const session = getDriver().session();
  try {
    const result = await session.run(
      `MATCH (p:Product {id: $id})
       SET p += $updates
       RETURN p`,
      { id: req.params.id, updates: req.body }
    );
    
    if (!result.records.length) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({
      success: true,
      data: result.records[0].get('p').properties
    });
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
};